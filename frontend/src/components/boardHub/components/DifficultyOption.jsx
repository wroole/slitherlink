export default function DifficultyOption({ active, difficulty, onSelect }) {
    return (
        <button
            type="button"
            onClick={() => onSelect(difficulty.value)}
            className={`relative flex flex-col items-center gap-1 rounded-xl border px-2 py-3 transition-all duration-150
                ${active
                    ? `${difficulty.border} ${difficulty.bg} shadow-[0_0_12px_rgba(0,0,0,0.3)]`
                    : 'border-gsborder bg-gsbg hover:border-gsborder2'
                }`}
        >
            <span className={`text-lg leading-none transition-colors ${active ? difficulty.text : 'text-gsmuted'}`}>
                {difficulty.icon}
            </span>

            <span className={`font-mono text-[11px] font-bold uppercase tracking-wide transition-colors ${active ? difficulty.text : 'text-gstext'}`}>
                {difficulty.label}
            </span>

            <span className={`text-[10px] transition-colors ${active ? difficulty.text : 'text-gsmuted'} opacity-80`}>
                {difficulty.size}
            </span>

            {active && (
                <span className={`absolute -top-[5px] left-1/2 -translate-x-1/2 h-[3px] w-6 rounded-full bg-gradient-to-r ${difficulty.color}`} />
            )}
        </button>
    )
}
