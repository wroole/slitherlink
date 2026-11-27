import { AVATAR_PRESETS } from '../constants.js'
import { initials } from '../helpers.js'

export default function Avatar({ value, name, large = false }) {
  const size = large ? 'h-20 w-20 text-xl' : 'h-14 w-14 text-sm'
  if (value?.startsWith('data:image/')) {
    return (
      <img
        src={value}
        alt=""
        className={`${size} shrink-0 rounded-full border-0 object-cover flex-shrink-0`}
      />
    )
  }

  const preset = AVATAR_PRESETS.find((item) => item.value === value) || AVATAR_PRESETS[0]
  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center rounded-full border-0 font-mono font-bold text-white flex-shrink-0`}
      style={{ background: preset.gradient }}
    >
      {initials(name)}
    </div>
  )
}
