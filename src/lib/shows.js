import tga from '../data/tga.json'
import goldenjoystick from '../data/goldenjoystick.json'
import gdc from '../data/gdc.json'
import steam from '../data/steam.json'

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
  {
    id: 'gdc',
    name: 'Game Developers Choice Awards',
    short: 'GDC Awards',
    icon: '🛠️',
    tagline: 'voted by developers, for developers',
    data: gdc,
  },
  {
    id: 'steam',
    name: 'The Steam Awards',
    short: 'Steam Awards',
    icon: '🎮',
    tagline: 'voted by the Steam community',
    data: steam,
  },
]
