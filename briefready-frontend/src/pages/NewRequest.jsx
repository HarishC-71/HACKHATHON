import PageHeader from '../components/PageHeader'
import RequestForm from '../components/RequestForm'

export default function NewRequest() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="New Project Request" description="Paste the request as the client wrote it. Vague wording is useful: it shows what needs clarifying." />
      <div className="card p-5 sm:p-6">
        <RequestForm showProjectName showSample rows={12} />
      </div>
    </div>
  )
}
