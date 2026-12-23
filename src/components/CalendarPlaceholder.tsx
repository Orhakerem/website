import { useLocale } from '@/i18n/useLocale';

const WEEK_ROWS = [0, 1, 2, 3, 4, 5];
const DAYS = [0, 1, 2, 3, 4, 5, 6];

/*
  Runs while the page is being read, before anything is painted: removes the rows that this month
  (and the next one on a wide screen) does not have, so that nothing moves when the calendar comes.
  Also opens the calendar folded on phones when the URL brings dates.
*/
const TRIM_SCRIPT = `(function(){var root=document.currentScript.parentNode,first=+root.dataset.weekStart,
n=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Jerusalem'}));
root.querySelectorAll('tbody').forEach(function(body,i){var y=n.getFullYear(),m=n.getMonth()+i,
lead=(new Date(y,m,1).getDay()-first+7)%7,rows=Math.ceil((lead+new Date(y,m+1,0).getDate())/7);
while(body.rows.length>rows)body.deleteRow(-1)});
var panel=root.closest('[data-revealed]');
if(panel&&/[?&]checkIn=\\d{4}-\\d\\d-\\d\\d(&|$)/.test(location.search))panel.dataset.revealed='true'})()`;

interface CalendarPlaceholderProps {
  className: string;
  /** The same as the calendar it stands for, so the sizes are the same. */
  classNames: Record<'months' | 'month' | 'month_caption' | 'weekdays' | 'weekday' | 'week' | 'day', string>;
  maxMonths: number;
}

/** Empty grid shown until the browser knows the date: the HTML may have been built weeks earlier. */
export default function CalendarPlaceholder({
  className,
  classNames,
  maxMonths,
}: CalendarPlaceholderProps) {
  const weekStart = useLocale() === 'fr' ? 1 : 0;

  return (
    <div className={className} data-week-start={weekStart} aria-hidden="true">
      <div className={classNames.months}>
        {(maxMonths > 1 ? [0, 1] : [0]).map((month) => (
          <div key={month} className={`${classNames.month} ${month > 0 ? 'max-md:hidden' : ''}`}>
            <div className={classNames.month_caption} />
            <table className="w-full">
              <thead>
                <tr className={classNames.weekdays}>
                  {DAYS.map((day) => (
                    <th key={day} className={classNames.weekday}>
                      &nbsp;
                    </th>
                  ))}
                </tr>
              </thead>
              {/* Raw markup: React must not look for the rows that the script removed. */}
              <tbody
                suppressHydrationWarning
                dangerouslySetInnerHTML={{
                  __html: WEEK_ROWS.map(
                    () =>
                      `<tr class="${classNames.week}">${DAYS.map(
                        () =>
                          `<td class="${classNames.day}"><span class="h-8 w-8 rounded-full bg-primary/[0.04]"></span></td>`,
                      ).join('')}</tr>`,
                  ).join(''),
                }}
              />
            </table>
          </div>
        ))}
      </div>
      <script dangerouslySetInnerHTML={{ __html: TRIM_SCRIPT }} />
    </div>
  );
}
