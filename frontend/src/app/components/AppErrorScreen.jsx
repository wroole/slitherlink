export default function AppErrorScreen({ error, onRetry }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gsbg text-gstext">
            <p className="font-mono text-red-400">Could not connect to backend: {error}</p>
            <p className="text-sm text-gsmuted">Make sure your Spring Boot server is running on port 8080</p>
            <button
                onClick={onRetry}
                className="mt-2 rounded-lg bg-gsaccent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
                Retry
            </button>
        </div>
    )
}
