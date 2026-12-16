// Shared category groups for every show. Order matters (first match wins).
export const GROUPS = [
  [/pc game of the year|best pc game|cvg best pc/i, 'pc', 'PC Game of the Year'],
  [/console game of the year|best console game/i, 'console', 'Console Game of the Year'],
  [/playstation|xbox|nintendo|gamecube|\bwii\b|\bsega\b|\bamiga\b|spectrum|commodore|atari|\bpsp\b|\bds\b|steam deck/i, 'platform', 'Platform Awards'],
  [/critics.? choice|editor.?s|developers.? choice/i, 'critics', "Critics' & Editors' Choice"],
  [/game direction|game design|^best design|best gameplay/i, 'direction', 'Game Direction & Design'],
  [/narrative|storytelling|best writing|story-rich|choices matter/i, 'narrative', 'Narrative'],
  [/art direction|visual design|visual art|artistic|best graphics|best visual|best looking game|visual style|environment/i, 'art', 'Art & Visuals'],
  [/score|music|soundtrack/i, 'music', 'Score & Music'],
  [/audio|sound design|best sounding/i, 'audio', 'Audio Design'],
  [/impact|for change|social/i, 'impact', 'Games for Impact'],
  [/accessib/i, 'access', 'Accessibility'],
  [/innovat/i, 'innovation', 'Innovation'],
  [/technology|programming|level design|character design/i, 'tech', 'Technology & Craft'],
  [/ongoing|still playing|live game|labor of love/i, 'ongoing', 'Ongoing / Still Playing'],
  [/community/i, 'community', 'Community'],
  [/debut|fresh indie|best new|early access/i, 'debut', 'Debut / Early Access'],
  [/indie|independent/i, 'indie', 'Independent'],
  [/mobile|handheld|portable|on the go/i, 'mobile', 'Mobile / Handheld'],
  [/\bvr\b|\bar\b|virtual reality/i, 'vr', 'VR / AR'],
  [/expansion|\bdlc\b/i, 'expansion', 'Expansion / DLC'],
  [/streaming/i, 'streaming', 'Streaming'],
  [/download|free.to.play|\bmmo\b|online game of the year/i, 'online', 'Online & Free-to-Play'],
  [/action\s*\/\s*adventure|action-adventure/i, 'actionadv', 'Action / Adventure'],
  [/e-?sports/i, 'esports', 'Esports Game'],
  [/action|shooter|fps/i, 'action', 'Action & Shooter'],
  [/role|rpg/i, 'rpg', 'Role Playing'],
  [/fighting|beat/i, 'fighting', 'Fighting'],
  [/family|kids|children/i, 'family', 'Family'],
  [/strategy|sim|puzzle|adventure/i, 'sim', 'Sim / Strategy / Adventure'],
  [/sports|racing|driving/i, 'sports', 'Sports / Racing'],
  [/co-?op|better with friends|competitive|multiplayer|online experience|best online/i, 'multi', 'Multiplayer'],
  [/adaptation|film-based/i, 'adaptation', 'Adaptation'],
  [/anticipated|most wanted|wanted|one to watch/i, 'anticipated', 'Most Anticipated'],
  [/player.s voice|audience award|fan favou?rite|people.s choice|girl.s choice/i, 'voice', "Players' / Audience Voice"],
  [/remaster|remake/i, 'remaster', 'Remaster'],
  [/user creation|mod\b/i, 'usercreation', 'User Creation'],
  [/game of the year|^best game$|game of all time/i, 'goty', 'Game of the Year'],
  [/test of time|all.?nighter|just 5 more|whoo+a+|cool before|hug|game within|suck at|sit back|villain|spaghetti|farm animal|boom boom|love.hate|no apologies|defies|haunts|vitruvius|cry havoc|grim enough|suspension|even better|not crying|fun with a machine|alternate history/i, 'fun', 'Fun Awards'],
]

export const OTHER = { id: 'other', label: 'Other' }

export const groupOf = (name) => {
  for (const [re, id, label] of GROUPS) if (re.test(name)) return { id, label }
  return OTHER
}

export const groupLabels = Object.fromEntries([...GROUPS.map(([, id, label]) => [id, label]), [OTHER.id, OTHER.label]])
export const groupIds = Object.keys(groupLabels)
