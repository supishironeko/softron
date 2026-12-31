// Every fur colour is drawn from the same poses. The sheets share one
// registration, so changing a skin only changes the folder the sprites come from.
export const furs = ['brown', 'black', 'gold', 'snow']
export const furSheets = ['softron', 'parts', 'faces', 'reactions', 'visemes']

export function furSheet(sheet, fur = 'brown') {
  return fur !== 'brown' && furs.includes(fur) ? `./fur/${fur}/${sheet}.webp` : `./${sheet}.webp`
}
