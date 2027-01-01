const STEP_HEIGHT = 1.1
const JUMP_STRENGTH = 0.57          

const BOSSES = [
  { id: 'bosses_of_mass_destruction:void_blossom', name: 'Void Blossom' },
  { id: 'bosses_of_mass_destruction:lich',         name: 'Night Lich' },
  { id: 'bosses_of_mass_destruction:gauntlet',     name: 'Nether Gauntlet' },
  { id: 'minecraft:wither',                        name: 'Wither' },
  { id: 'minecraft:ender_dragon',                  name: 'Ender Dragon' },
  { id: 'bosses_of_mass_destruction:obsidilith',   name: 'Obsidilith' },
]

function progress(server) {
  return server.persistentData.getInt('moddyProgress')
}

function bossIndex(type) {
  for (let i = 0; i < BOSSES.length; i++) {
    if (BOSSES[i].id == type) return i
  }
  return -1
}

function boost(event) {
  let name = event.player.username
  event.server.runCommandSilent(`attribute ${name} minecraft:generic.step_height base set ${STEP_HEIGHT}`)
  event.server.runCommandSilent(`attribute ${name} minecraft:generic.jump_strength base set ${JUMP_STRENGTH}`)
}

PlayerEvents.loggedIn(boost)
PlayerEvents.respawned(boost)

EntityEvents.beforeHurt(event => {
  let index = bossIndex(event.entity.type)
  if (index < 0 || index <= progress(event.server)) return
  if (event.damage > 1000000) return   // /kill works

  event.damage = 0
  let player = event.source.player
  if (player) {
    player.setStatusMessage(Text.red(`Defeat this first: ${BOSSES[progress(event.server)].name}`))
  }
})

EntityEvents.death(event => {
  let index = bossIndex(event.entity.type)
  if (index < 0 || index != progress(event.server)) return

  event.server.persistentData.putInt('moddyProgress', index + 1)
 })
