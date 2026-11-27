import { DIFFICULTIES } from '../constants.js'
import DifficultyOption from './DifficultyOption.jsx'

export default function DifficultyPicker({ difficulty, onSelect }) {
    return (
        <>
            <p className="mb-3 text-center text-xs uppercase tracking-[0.2em] text-gsmuted">Difficulty</p>
            <div className="grid grid-cols-4 gap-2">
                {DIFFICULTIES.map((option) => (
                    <DifficultyOption
                        key={option.value}
                        active={difficulty === option.value}
                        difficulty={option}
                        onSelect={onSelect}
                    />
                ))}
            </div>
        </>
    )
}
