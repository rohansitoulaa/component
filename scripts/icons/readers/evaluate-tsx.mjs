/**
 * Works out what a downloaded icon component renders and what it does on
 * hover, without running it. The file is parsed, and this small interpreter
 * walks the syntax tree. It knows only what icon files use and throws on
 * anything else, so nothing is guessed.
 */
import ts from "typescript";

const { SyntaxKind } = ts;

export class Unsupported extends Error {}

function unsupported(what) {
  throw new Unsupported(what);
}

class Scope {
  #values = new Map();
  #parent;

  constructor(parent) {
    this.#parent = parent;
  }
  get(name) {
    if (this.#values.has(name)) return this.#values.get(name);
    if (this.#parent) return this.#parent.get(name);
    return unsupported(`the unknown name ${name}`);
  }
  set(name, value) {
    this.#values.set(name, value);
  }
}

/** Wraps what a function returned, to tell it from a statement without one. */
class Returned {
  constructor(value) {
    this.value = value;
  }
}

const binary = {
  [SyntaxKind.PlusToken]: (a, b) => a + b,
  [SyntaxKind.MinusToken]: (a, b) => a - b,
  [SyntaxKind.AsteriskToken]: (a, b) => a * b,
  [SyntaxKind.SlashToken]: (a, b) => a / b,
  [SyntaxKind.PercentToken]: (a, b) => a % b,
  [SyntaxKind.AsteriskAsteriskToken]: (a, b) => a ** b,
  [SyntaxKind.LessThanToken]: (a, b) => a < b,
  [SyntaxKind.GreaterThanToken]: (a, b) => a > b,
  [SyntaxKind.LessThanEqualsToken]: (a, b) => a <= b,
  [SyntaxKind.GreaterThanEqualsToken]: (a, b) => a >= b,
  [SyntaxKind.EqualsEqualsToken]: (a, b) => a == b,
  [SyntaxKind.ExclamationEqualsToken]: (a, b) => a != b,
  [SyntaxKind.EqualsEqualsEqualsToken]: (a, b) => a === b,
  [SyntaxKind.ExclamationEqualsEqualsToken]: (a, b) => a !== b,
};

const ignoredStatements = new Set([
  SyntaxKind.ImportDeclaration,
  SyntaxKind.InterfaceDeclaration,
  SyntaxKind.TypeAliasDeclaration,
  SyntaxKind.ExportDeclaration,
  SyntaxKind.EmptyStatement,
]);

/** The methods icon files call on lists and texts. */
const methods = new Set(
  "map filter flatMap slice concat reverse join includes forEach replace toString toFixed".split(
    " ",
  ),
);

/** Reads a property, but never one that leads to a prototype. */
function read(object, key) {
  if (object == null) unsupported(`${String(key)} of nothing`);
  if (["__proto__", "constructor", "prototype"].includes(String(key))) {
    unsupported(`the property ${String(key)}`);
  }
  return object[key];
}

/**
 * Returns the tree the component renders and the steps of its two hover
 * handlers. A node is `{ tag, isMotion, attrs, children }`. A step is a list
 * of `{ control, target, transition, isAwaited }`: everything that starts
 * together, and whether the next step waits for it.
 */
export function evaluateIcon(source, fileName) {
  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );

  let component;
  let handle;
  let controlCount = 0;
  /** What the handler being recorded started, and where it waited. */
  let events;

  function makeFunction(parameters, body, scope) {
    return (...args) => {
      const inner = new Scope(scope);
      parameters.forEach((parameter, index) => {
        const value =
          args[index] === undefined && parameter.initializer
            ? evaluate(parameter.initializer, inner)
            : args[index];
        bind(parameter.name, value, inner);
      });
      if (!ts.isBlock(body)) return evaluate(body, inner);
      const result = runBlock(body.statements, inner);
      return result instanceof Returned ? result.value : undefined;
    };
  }

  function bind(name, value, scope) {
    if (ts.isIdentifier(name)) {
      scope.set(name.text, value);
      return;
    }
    if (ts.isArrayBindingPattern(name)) {
      name.elements.forEach((element, index) => {
        if (!ts.isOmittedExpression(element)) {
          bind(element.name, value?.[index], scope);
        }
      });
      return;
    }
    const used = new Set();
    for (const element of name.elements) {
      if (element.dotDotDotToken) {
        const rest = Object.entries(value ?? {}).filter(
          ([key]) => !used.has(key),
        );
        bind(element.name, Object.fromEntries(rest), scope);
        continue;
      }
      const key = (element.propertyName ?? element.name).text;
      used.add(key);
      let item = value?.[key];
      if (item === undefined && element.initializer) {
        item = evaluate(element.initializer, scope);
      }
      bind(element.name, item, scope);
    }
  }

  function runBlock(statements, scope) {
    for (const statement of statements) {
      const result = run(statement, scope);
      if (result instanceof Returned) return result;
    }
  }

  function run(statement, scope) {
    if (ignoredStatements.has(statement.kind)) return;
    if (ts.isVariableStatement(statement)) {
      for (const { name, initializer } of statement.declarationList
        .declarations) {
        const value = initializer && evaluate(initializer, scope);
        bind(name, value, scope);
      }
      return;
    }
    if (ts.isExpressionStatement(statement)) {
      evaluate(statement.expression, scope);
      return;
    }
    if (ts.isReturnStatement(statement)) {
      const { expression } = statement;
      return new Returned(expression && evaluate(expression, scope));
    }
    if (ts.isIfStatement(statement)) {
      const branch = evaluate(statement.expression, scope)
        ? statement.thenStatement
        : statement.elseStatement;
      return branch && run(branch, scope);
    }
    if (ts.isBlock(statement)) {
      return runBlock(statement.statements, new Scope(scope));
    }
    if (ts.isFunctionDeclaration(statement) && statement.body) {
      const { name, parameters, body } = statement;
      scope.set(name.text, makeFunction(parameters, body, scope));
      return;
    }
    // Nothing here can fail, so only the first part runs.
    if (ts.isTryStatement(statement)) return run(statement.tryBlock, scope);
    unsupported(`the statement ${SyntaxKind[statement.kind]}`);
  }

  function evaluateList(nodes, scope) {
    return nodes
      .filter((node) => !ts.isOmittedExpression(node))
      .flatMap((node) =>
        ts.isSpreadElement(node)
          ? evaluate(node.expression, scope)
          : [evaluate(node, scope)],
      );
  }

  function evaluate(node, scope) {
    if (
      ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isNonNullExpression(node) ||
      ts.isSatisfiesExpression(node)
    ) {
      return evaluate(node.expression, scope);
    }
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (node.kind === SyntaxKind.TrueKeyword) return true;
    if (node.kind === SyntaxKind.FalseKeyword) return false;
    if (node.kind === SyntaxKind.NullKeyword) return null;
    if (ts.isIdentifier(node)) {
      if (node.text === "undefined") return undefined;
      if (node.text === "Infinity") return Infinity;
      return scope.get(node.text);
    }
    if (ts.isTemplateExpression(node)) {
      const parts = node.templateSpans.map(
        (span) => `${evaluate(span.expression, scope)}${span.literal.text}`,
      );
      return node.head.text + parts.join("");
    }
    if (ts.isPrefixUnaryExpression(node)) {
      const value = evaluate(node.operand, scope);
      if (node.operator === SyntaxKind.MinusToken) return -value;
      if (node.operator === SyntaxKind.PlusToken) return +value;
      if (node.operator === SyntaxKind.ExclamationToken) return !value;
    }
    if (ts.isArrayLiteralExpression(node)) {
      return evaluateList(node.elements, scope);
    }
    if (ts.isObjectLiteralExpression(node)) return evaluateObject(node, scope);
    if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
      return makeFunction(node.parameters, node.body, scope);
    }
    if (ts.isConditionalExpression(node)) {
      const chosen = evaluate(node.condition, scope)
        ? node.whenTrue
        : node.whenFalse;
      return evaluate(chosen, scope);
    }
    if (ts.isAwaitExpression(node)) {
      return waitFor(evaluate(node.expression, scope));
    }
    if (ts.isBinaryExpression(node)) return evaluateBinary(node, scope);
    if (ts.isPropertyAccessExpression(node)) {
      const object = evaluate(node.expression, scope);
      if (object == null && node.questionDotToken) return undefined;
      return read(object, node.name.text);
    }
    if (ts.isElementAccessExpression(node)) {
      const object = evaluate(node.expression, scope);
      return read(object, evaluate(node.argumentExpression, scope));
    }
    if (ts.isCallExpression(node)) return evaluateCall(node, scope);
    if (
      ts.isJsxElement(node) ||
      ts.isJsxSelfClosingElement(node) ||
      ts.isJsxFragment(node)
    ) {
      return evaluateJsx(node, scope);
    }
    if (ts.isRegularExpressionLiteral(node)) {
      const [, pattern, flags] = node.text.match(/^\/(.*)\/(\w*)$/);
      return new RegExp(pattern, flags);
    }
    return unsupported(`the expression ${SyntaxKind[node.kind]}`);
  }

  function evaluateObject(node, scope) {
    const object = {};
    for (const property of node.properties) {
      if (ts.isSpreadAssignment(property)) {
        Object.assign(object, evaluate(property.expression, scope));
      } else if (ts.isShorthandPropertyAssignment(property)) {
        object[property.name.text] = scope.get(property.name.text);
      } else {
        const key = ts.isComputedPropertyName(property.name)
          ? evaluate(property.name.expression, scope)
          : property.name.text;
        object[key] = ts.isMethodDeclaration(property)
          ? makeFunction(property.parameters, property.body, scope)
          : evaluate(property.initializer, scope);
      }
    }
    return object;
  }

  function evaluateBinary(node, scope) {
    const operator = node.operatorToken.kind;
    if (operator === SyntaxKind.EqualsToken) {
      // Only `ref.current = value` appears in icon files.
      if (
        !ts.isPropertyAccessExpression(node.left) ||
        node.left.name.text !== "current"
      ) {
        unsupported("an assignment");
      }
      const object = evaluate(node.left.expression, scope);
      return (object.current = evaluate(node.right, scope));
    }
    const left = evaluate(node.left, scope);
    if (operator === SyntaxKind.AmpersandAmpersandToken) {
      return left && evaluate(node.right, scope);
    }
    if (operator === SyntaxKind.BarBarToken) {
      return left || evaluate(node.right, scope);
    }
    if (operator === SyntaxKind.QuestionQuestionToken) {
      return left ?? evaluate(node.right, scope);
    }
    const apply = binary[operator];
    if (!apply) unsupported(`the operator ${SyntaxKind[operator]}`);
    return apply(left, evaluate(node.right, scope));
  }

  function evaluateCall(node, scope) {
    const callee = node.expression;
    if (ts.isPropertyAccessExpression(callee)) {
      const object = evaluate(callee.expression, scope);
      const name = callee.name.text;
      if (object == null && callee.questionDotToken) return undefined;
      const isBuiltIn = Array.isArray(object) || typeof object !== "object";
      if (isBuiltIn && !methods.has(name)) unsupported(`the method ${name}`);
      const method = read(object, name);
      if (method == null && node.questionDotToken) return undefined;
      if (typeof method !== "function") unsupported(`the method ${name}`);
      return method.apply(object, evaluateList(node.arguments, scope));
    }
    const called = evaluate(callee, scope);
    if (called == null && node.questionDotToken) return undefined;
    if (typeof called !== "function") {
      unsupported(`the call ${callee.getText(file)}`);
    }
    return called(...evaluateList(node.arguments, scope));
  }

  function evaluateJsx(node, scope) {
    const children = ts.isJsxSelfClosingElement(node)
      ? []
      : node.children.flatMap((child) => {
          if (ts.isJsxText(child)) {
            const text = child.text.trim();
            return text ? [text] : [];
          }
          const value = ts.isJsxExpression(child)
            ? child.expression && evaluate(child.expression, scope)
            : evaluate(child, scope);
          return [value]
            .flat(9)
            .filter((item) => item != null && typeof item !== "boolean");
        });
    if (ts.isJsxFragment(node)) return children;

    const opening = ts.isJsxElement(node) ? node.openingElement : node;
    const attrs = {};
    for (const attribute of opening.attributes.properties) {
      if (ts.isJsxSpreadAttribute(attribute)) {
        Object.assign(attrs, evaluate(attribute.expression, scope));
        continue;
      }
      const { initializer } = attribute;
      attrs[attribute.name.getText(file)] = !initializer
        ? true
        : ts.isStringLiteral(initializer)
          ? initializer.text
          : evaluate(initializer.expression, scope);
    }
    delete attrs.key;

    const name = opening.tagName.getText(file);
    /* AnimatePresence matters only when parts come and go. That takes state,
       which isn't known here. */
    if (["Fragment", "LazyMotion", "AnimatePresence"].includes(name)) {
      return children;
    }
    const motionTag = name.match(/^(?:motion|m)\.(\w+)$/)?.[1];
    if (!motionTag && /^[A-Z]/.test(name)) {
      return evaluate(opening.tagName, scope)({ ...attrs, children });
    }
    return {
      tag: motionTag ?? name,
      isMotion: motionTag !== undefined,
      attrs,
      children,
    };
  }

  /** Notes what a handler waits for before it goes on. */
  function waitFor(value) {
    const pending = [value].flat(9).filter((item) => item?.started);
    if (pending.length > 0) {
      events?.push({ waitsFor: pending.map(({ started }) => started) });
    }
  }

  function makeControls() {
    const control = controlCount++;
    return {
      control,
      start(target, transition) {
        if (!events) unsupported("motion that starts by itself");
        const started = { control, target, transition };
        events.push(started);
        const promise = {
          started,
          then(next) {
            waitFor(promise);
            next?.();
            return promise;
          },
          catch: () => promise,
        };
        return promise;
      },
      // Whatever starts next stops what ran before.
      stop() {},
      set: () => unsupported("controls.set"),
    };
  }

  const easings = ["linear", "easeIn", "easeOut", "easeInOut"];
  const mathNames = ["min", "max", "round", "floor", "ceil", "abs"];
  const globals = {
    ...Object.fromEntries(easings.map((name) => [name, name])),
    cubicBezier: (...points) => points,
    Number: { POSITIVE_INFINITY: Infinity },
    Math: {
      ...Object.fromEntries(mathNames.map((name) => [name, Math[name]])),
      PI: Math.PI,
      sin: Math.sin,
      cos: Math.cos,
      random: () => unsupported("random values"),
    },
    Array: {
      from: (list, map) => Array.from({ length: list.length, ...list }, map),
      isArray: Array.isArray,
    },
    Object: {
      keys: Object.keys,
      values: Object.values,
      entries: Object.entries,
    },
    Promise: { all: (list) => list },
    cn: (...names) => names.filter(Boolean).join(" "),
    domMin: undefined,
    useAnimation: makeControls,
    useAnimationControls: makeControls,
    useCallback: (callback) => callback,
    useMemo: (create) => create(),
    useRef: (value) => ({ current: value ?? null }),
    useReducedMotion: () => false,
    useId: () => "id",
    useImperativeHandle: (_, create) => {
      handle = create;
    },
    forwardRef: (render) => (component = render),
    memo: (inner) => inner,
  };

  const scope = new Scope();
  for (const [name, value] of Object.entries(globals)) scope.set(name, value);
  const statements = file.statements.filter(
    (statement) => !/^\w+\.displayName\b/.test(statement.getText(file)),
  );
  runBlock(statements, scope);
  if (!component) unsupported("a file without a component");
  const [root] = [component({}, null)].flat();

  function record(handler) {
    events = [];
    handler?.({});
    const steps = [];
    let step = [];
    for (const event of [...events, { waitsFor: [] }]) {
      if (!event.waitsFor) {
        step.push(event);
      } else if (step.length > 0) {
        steps.push(
          step.map((start) => ({
            ...start,
            isAwaited: event.waitsFor.includes(start),
          })),
        );
        step = [];
      }
    }
    events = undefined;
    return steps;
  }

  const enter = record(root.attrs.onMouseEnter);
  const leave = record(root.attrs.onMouseLeave);
  /* One icon plays only through its ref. Asking every icon for its ref would
     tell them they are controlled, and their hover would stop working. */
  const byRef = enter.length === 0 && handle ? handle() : undefined;
  return {
    root,
    enter: byRef ? record(byRef.startAnimation) : enter,
    leave: byRef ? record(byRef.stopAnimation) : leave,
  };
}
