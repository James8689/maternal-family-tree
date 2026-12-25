import { familyData } from '../lib/family'
import { cleanProse } from '../lib/text'

export function NotesPanel() {
  return (
    <div className="notes-panel">
      <section>
        <h3>Dinner questions</h3>
        <p className="panel-lead">
          These are the fastest ways to unlock Grandma Myrna Varela&apos;s Puerto Rico side and round
          out the living family story.
        </p>
        {familyData.dinner_questions.map((item) => (
          <article key={item.question} className="note-card">
            <span className="note-priority">{cleanProse(item.priority)}</span>
            <strong>{cleanProse(item.question)}</strong>
            <p>{cleanProse(item.why)}</p>
          </article>
        ))}
      </section>
      <section>
        <h3>Caught online tree errors</h3>
        {familyData.corrections.map((item) => (
          <article key={item.title} className="note-card">
            <strong>{cleanProse(item.title)}</strong>
            <p>{cleanProse(item.summary)}</p>
          </article>
        ))}
      </section>
      {familyData.notes.length ? (
        <section>
          <h3>Research notes</h3>
          {familyData.notes.map((note) => (
            <article key={note} className="note-card">
              <p>{cleanProse(note)}</p>
            </article>
          ))}
        </section>
      ) : null}
    </div>
  )
}
