import tga from '../data/tga.json'
import goldenjoystick from '../data/goldenjoystick.json'

export const SHOWS = [
  {
    id: 'tga',
    name: 'The Game Awards',
    short: 'The Game Awards',
    icon: '🏆',
    tagline: 'the industry’s biggest night',
    data: tga,
  },
  {
    id: 'goldenjoystick',
    name: 'Golden Joystick Awards',
    short: 'Golden Joystick',
    icon: '🕹️',
    tagline: 'fan-voted since 1983',
    data: goldenjoystick,
  },
]
