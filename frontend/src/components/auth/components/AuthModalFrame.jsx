export default function AuthModalFrame({ children, textAlignClass = 'text-left' }) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#080810d1] backdrop-blur-sm">
      <div className={`w-[440px] max-w-[94vw] rounded-[20px] border border-gsborder2 bg-gssurface p-7 shadow-[0_24px_48px_rgba(0,0,0,0.35)] ${textAlignClass}`}>
        {children}
      </div>
    </div>
  )
}
