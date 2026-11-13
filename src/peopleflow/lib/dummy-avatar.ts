/** Creates a stable, locally rendered portrait for demo users without a photo. */
export function getDummyAvatarUrl(identity: string | null | undefined) {
  const value = identity?.trim() || "peopleflow-demo"
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0
  }
  const palettes = [
    ["#F6C9A7", "#49352E", "#D9E8F2"],
    ["#8D5A43", "#201B25", "#F7D9CF"],
    ["#E9B98C", "#5A3428", "#DCEDE4"],
    ["#C98668", "#30232B", "#E4DDF5"],
    ["#F2D0B2", "#76513E", "#F8E6B8"],
    ["#A96E51", "#191A20", "#D9E9F5"],
  ]
  const [skin, hair, shirt] = palettes[Math.abs(hash) % palettes.length]
  const style = Math.abs(hash >> 4) % 3
  const hairShape = style === 0
    ? '<path d="M27 39c-2-18 8-28 22-28 16 0 25 12 23 30l-7-8-3-10c-8 7-18 10-34 9z" fill="' + hair + '"/>'
    : style === 1
      ? '<path d="M25 39c-2-19 8-29 24-29 16 0 25 12 22 30l-8-9-2-11c-10 7-21 9-34 9z" fill="' + hair + '"/><path d="M25 35c-5 4-5 20-1 27l6-3-1-23zm46 0c5 4 5 20 1 27l-6-3 1-23z" fill="' + hair + '"/>'
      : '<path d="M26 39c-2-19 8-29 23-29 17 0 26 12 23 30l-8-9-3-11c-8 8-20 10-34 9z" fill="' + hair + '"/><path d="M26 41c-2 13 4 25 10 30l-7 2c-10-8-13-23-10-33z" fill="' + hair + '"/>'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="${shirt}"/><path d="M11 96c2-20 15-31 37-31s35 11 37 31" fill="${style === 1 ? "#6B7D9C" : "#668C80"}"/><path d="M39 59h18v13H39z" fill="${skin}"/><path d="M25 42c0-18 9-28 23-28s23 10 23 28v7c0 16-10 27-23 27S25 65 25 49z" fill="${skin}"/>${hairShape}<ellipse cx="39" cy="47" rx="2" ry="2.5" fill="#332A28"/><ellipse cx="57" cy="47" rx="2" ry="2.5" fill="#332A28"/><path d="M42 58c4 4 9 4 13 0" fill="none" stroke="#9C5E50" stroke-width="2" stroke-linecap="round"/><path d="M37 40h6m10 0h6" stroke="${hair}" stroke-width="2.5" stroke-linecap="round"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
