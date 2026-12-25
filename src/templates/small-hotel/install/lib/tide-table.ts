import type { Tide } from "./hotel-type";

/**
 * Reads a table with a day in each line, copied from the harbour office:
 * "2027-06-11  low 03:52  high 10:05". Local time, with summer time in it.
 */
export function readTideTable(table: string): Tide[] {
  return table.split("\n").flatMap((line) => {
    const [day] = line.trim().split(/\s+/);
    return [...line.matchAll(/(low|high) (\d\d:\d\d)/g)].map(
      ([, type, time]) => ({
        time: `${day}T${time}`,
        type: type as Tide["type"],
      }),
    );
  });
}

/**
 * Made up, to look at the design. Nobody may walk out by it, so it has to stay
 * marked as "made-up" in the hotel file until it is replaced.
 */
export const madeUpTable = `
  2027-06-05  high 05:11  low 11:23  high 17:36  low 23:47
  2027-06-06  high 06:00  low 12:12  high 18:25
  2027-06-07  low 00:36  high 06:49  low 13:01  high 19:14
  2027-06-08  low 01:25  high 07:38  low 13:50  high 20:03
  2027-06-09  low 02:14  high 08:27  low 14:39  high 20:52
  2027-06-10  low 03:03  high 09:16  low 15:28  high 21:41
  2027-06-11  low 03:52  high 10:05  low 16:17  high 22:30
  2027-06-12  low 04:41  high 10:54  low 17:06  high 23:19
  2027-06-13  low 05:30  high 11:43  low 17:55
  2027-06-14  high 00:08  low 06:19  high 12:32  low 18:44
  2027-06-15  high 00:57  low 07:08  high 13:21  low 19:33
  2027-06-16  high 01:46  low 07:57  high 14:10  low 20:22
  2027-06-17  high 02:35  low 08:46  high 14:59  low 21:11
  2027-06-18  high 03:24  low 09:35  high 15:48  low 22:00
  2027-06-19  high 04:13  low 10:24  high 16:37  low 22:49
  2027-06-20  high 05:02  low 11:13  high 17:26  low 23:38
  2027-06-21  high 05:51  low 12:02  high 18:15
  2027-06-22  low 00:27  high 06:40  low 12:51  high 19:04
  2027-06-23  low 01:16  high 07:29  low 13:40  high 19:53
  2027-06-24  low 02:05  high 08:18  low 14:29  high 20:42
  2027-06-25  low 02:54  high 09:07  low 15:18  high 21:31
  2027-06-26  low 03:43  high 09:56  low 16:07  high 22:20
  2027-06-27  low 04:32  high 10:45  low 16:56  high 23:09
  2027-06-28  low 05:21  high 11:34  low 17:45  high 23:58
  2027-06-29  low 06:10  high 12:23  low 18:34
  2027-06-30  high 00:47  low 06:59  high 13:12  low 19:23
  2027-07-01  high 01:36  low 07:48  high 14:01  low 20:12
  2027-07-02  high 02:25  low 08:37  high 14:50  low 21:01
  2027-07-03  high 03:14  low 09:26  high 15:39  low 21:50
  2027-07-04  high 04:03  low 10:15  high 16:28  low 22:39
  2027-07-05  high 04:52  low 11:04  high 17:17  low 23:28
  2027-07-06  high 05:41  low 11:53  high 18:06
  2027-07-07  low 00:17  high 06:30  low 12:42  high 18:55
  2027-07-08  low 01:06  high 07:19  low 13:31  high 19:44
  2027-07-09  low 01:55  high 08:08  low 14:20  high 20:33
  2027-07-10  low 02:44  high 08:57  low 15:09  high 21:22
  2027-07-11  low 03:33  high 09:46  low 15:58  high 22:11
`;
