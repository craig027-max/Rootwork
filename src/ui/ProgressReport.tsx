import { Fragment, useMemo, useState } from 'react';
import { useWondralStore, readStoredLearner } from '../app/store';
import {
  buildProgressReport,
  defaultReportRange,
  formatReportDate,
  isReportDay,
  progressReportActivityLines,
  REPORT_APP_NAME,
  type ProgressReport as ProgressReportData,
  type ProgressReportRange,
  type ProgressReportSet,
} from '../core/progressReport';
import '../styles/report.css';
import { Button } from './components/Button';

function setSentence(set: ProgressReportSet): string {
  const detail = set.detail ? ` — ${set.detail}` : '';
  const progress =
    set.status === 'mastered'
      ? `${set.learned} of ${set.total} roots learned`
      : `${set.learned} of ${set.total} roots learned, ${set.learnedInRange} in this range`;
  const when =
    set.status === 'mastered'
      ? `Mastered ${formatReportDate(set.date)}`
      : `First in this range: ${formatReportDate(set.date)}`;
  const status = set.status === 'mastered' ? 'Mastered' : 'Started';
  return `${set.name}${detail}. ${status}. ${progress}. ${when}.`;
}

function ReportBody({ report }: { report: ProgressReportData }) {
  return (
    <>
      <h3>Root sets</h3>
      {report.sets.length === 0 ? (
        <p>No root sets started or mastered in this range.</p>
      ) : (
        <ul className="ww-report-sets">
          {report.sets.map((set) => (
            <li key={set.name}>{setSentence(set)}</li>
          ))}
        </ul>
      )}

      <h3>Words learned or remembered</h3>
      {report.words.length === 0 ? (
        <p>No words learned or remembered in this range.</p>
      ) : (
        <table className="ww-report-table">
          <thead>
            <tr>
              <th scope="col">Word</th>
              <th scope="col">Meaning</th>
              <th scope="col">Learned</th>
              <th scope="col">Remembered</th>
            </tr>
          </thead>
          <tbody>
            {report.words.map((word) => (
              <Fragment key={word.id}>
                <tr>
                  <th scope="row">{word.word}</th>
                  <td>{word.meaning}</td>
                  <td>{word.learnedOn ? formatReportDate(word.learnedOn) : ''}</td>
                  <td>{word.rememberedOn ? formatReportDate(word.rememberedOn) : ''}</td>
                </tr>
                {word.examples.length > 0 ? (
                  <tr>
                    <td colSpan={4}>
                      <ul className="ww-report-examples">
                        {word.examples.map((example, index) => (
                          <li key={`${word.id}-${index}`}>
                            {example.word}
                            {example.meaning ? ` — ${example.meaning}` : ''}
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}

      <h3>Activity</h3>
      {progressReportActivityLines(report.activity).map((line) => (
        <p key={line}>{line}</p>
      ))}

      <h3>Still needs practice</h3>
      {report.practice.length === 0 ? (
        <p>No repeat-miss questions are saved.</p>
      ) : (
        <>
          <p>
            These questions still need practice. The number is the repeat-miss count saved on this
            device. A correct answer clears it. Miss dates are not saved.
          </p>
          <table className="ww-report-table">
            <thead>
              <tr>
                <th scope="col">Word</th>
                <th scope="col">Meaning</th>
                <th scope="col">Question</th>
                <th scope="col">Misses</th>
              </tr>
            </thead>
            <tbody>
              {report.practice.map((item) => (
                <tr key={item.id}>
                  <th scope="row">{item.word}</th>
                  <td>{item.meaning ?? ''}</td>
                  <td>{item.question}</td>
                  <td>{item.misses}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

/**
 * Printable per-student record for a parent. Opened from For grown-ups after
 * the grown-up check. Dates default to August 1 through today.
 */
export function ProgressReport({ today }: { today?: Date }) {
  const students = useWondralStore((s) => s.students);
  const authUser = useWondralStore((s) => s.authUser);
  const setView = useWondralStore((s) => s.setView);
  const [clock] = useState(() => today ?? new Date());
  const [range, setRange] = useState<ProgressReportRange>(() => defaultReportRange(clock));
  const signedIn = Boolean(authUser && !authUser.isAnonymous);

  const reports = useMemo(() => {
    const people =
      students.length > 0
        ? students.map((student) => ({ id: student.id, name: student.nickname }))
        : [{ id: null, name: null }];
    return people.map((person) => {
      const stored = readStoredLearner(person.id);
      return {
        id: person.id ?? 'device',
        report: buildProgressReport({
          displayName: person.name,
          progress: stored.progress,
          stats: stored.stats,
          dailyRun: stored.dailyRun,
          rushRecap: stored.rushRecap,
          repeatMiss: stored.repeatMiss,
          range,
          generatedOn: clock,
        }),
      };
    });
  }, [students, range, clock]);

  function changeRange(which: 'start' | 'end', value: string) {
    if (!isReportDay(value)) return;
    setRange((prev) => {
      if (which === 'start') return { start: value, end: value > prev.end ? value : prev.end };
      return { start: value < prev.start ? value : prev.start, end: value };
    });
  }

  const rangeLabel = `${formatReportDate(range.start)} – ${formatReportDate(range.end)}`;
  const generatedLabel = formatReportDate(reports[0]?.report.generatedOn || '');

  return (
    <article className="ww-report" data-screen="progress-report">
      <header className="ww-report-banner">
        <p className="ww-eyebrow">{REPORT_APP_NAME}</p>
        <h1>Progress report</h1>
        <p>{rangeLabel}</p>
        <p>Generated {generatedLabel}</p>
        <p className="ww-muted">Learning saved on this device.</p>
      </header>

      <div className="ww-report-controls">
        <label htmlFor="ww-report-from">
          From
          <input
            id="ww-report-from"
            className="ww-input"
            type="date"
            value={range.start}
            max={range.end}
            onChange={(event) => changeRange('start', event.target.value)}
          />
        </label>
        <label htmlFor="ww-report-to">
          To
          <input
            id="ww-report-to"
            className="ww-input"
            type="date"
            value={range.end}
            min={range.start}
            onChange={(event) => changeRange('end', event.target.value)}
          />
        </label>
        <Button type="button" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
        <Button type="button" variant="ghost" onClick={() => setView(signedIn ? 'dashboard' : 'grownups')}>
          Back
        </Button>
      </div>

      {reports.map((entry, index) => (
        <section className="ww-report-student" key={entry.id} data-student={entry.id}>
          {index > 0 ? (
            <p className="ww-report-continued">
              {REPORT_APP_NAME} · Progress report · {rangeLabel} · Generated {generatedLabel}
            </p>
          ) : null}
          {entry.report.displayName ? <h2>{entry.report.displayName}</h2> : null}
          <ReportBody report={entry.report} />
        </section>
      ))}
    </article>
  );
}
