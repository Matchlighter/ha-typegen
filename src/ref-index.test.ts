import { RegistryRefIndex } from './ref-index.js'

const areas = new RegistryRefIndex([
  { id: 'living_room', name: 'Living Room', aliases: ['Lounge'] },
  // Named like another area's ID / aliased like another's name
  { id: 'den', name: 'living_room', aliases: ['Living Room', 'Snug'] },
])

describe('RegistryRefIndex', () => {
  it('resolves a bare ref by ID, else name, else alias', () => {
    expect(areas.resolve('living_room')).toEqual(['living_room'])
    expect(areas.resolve('Living Room')).toEqual(['living_room'])
    expect(areas.resolve('Snug')).toEqual(['den'])
    expect(areas.resolve('Kitchen')).toEqual([])
  })

  it('forces ID with `id:`, name or alias with `name:`', () => {
    expect(areas.resolve('id:den')).toEqual(['den'])
    expect(areas.resolve('id:Lounge')).toEqual([])
    expect(areas.resolve('name:living_room')).toEqual(['den'])
    expect(areas.resolve('name:Living Room')).toEqual(['living_room', 'den'])
    expect(areas.resolve('name:Lounge')).toEqual(['living_room'])
  })

  it('resolves several refs, deduped, keeping refs that name nothing verbatim', () => {
    expect(areas.resolveAll(['Lounge', 'id:living_room', 'Kitchen'])).toEqual(['living_room', 'Kitchen'])
  })

  it('names entries by ID', () => {
    expect(areas.nameOf('den')).toBe('living_room')
    expect(areas.nameOf('kitchen')).toBeUndefined()
  })
})
