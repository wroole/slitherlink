export default function GuestAuthActions({ onOpenRegister, onOpenLogin }) {
    return (
        <>
            <button
                type="button"
                onClick={onOpenRegister}
                className="mt-2 w-full rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-2 text-center font-semibold text-gstext transition hover:bg-[#1f1f38]"
            >
                Register Account
            </button>

            <button
                type="button"
                onClick={onOpenLogin}
                className="mt-2 w-full rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-2 text-center font-semibold text-gstext transition hover:bg-[#1f1f38]"
            >
                Login
            </button>
        </>
    )
}
