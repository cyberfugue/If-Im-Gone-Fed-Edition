import type { BibleVerse, VerseTheme } from '@/types'

export const verses: BibleVerse[] = [
  // Peace
  { text: 'Be still, and know that I am God.', reference: 'Psalm 46:10', theme: 'peace' },
  { text: 'Peace I leave with you; my peace I give you. Do not let your hearts be troubled and do not be afraid.', reference: 'John 14:27', theme: 'peace' },
  { text: 'And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.', reference: 'Philippians 4:7', theme: 'peace' },
  { text: 'You will keep in perfect peace those whose minds are steadfast, because they trust in you.', reference: 'Isaiah 26:3', theme: 'peace' },

  // Grief
  { text: 'He heals the brokenhearted and binds up their wounds.', reference: 'Psalm 147:3', theme: 'grief' },
  { text: 'Blessed are those who mourn, for they will be comforted.', reference: 'Matthew 5:4', theme: 'grief' },
  { text: 'The Lord is close to the brokenhearted and saves those who are crushed in spirit.', reference: 'Psalm 34:18', theme: 'grief' },
  { text: 'Weeping may stay for the night, but rejoicing comes in the morning.', reference: 'Psalm 30:5', theme: 'grief' },

  // Strength
  { text: 'I can do all this through him who gives me strength.', reference: 'Philippians 4:13', theme: 'strength' },
  { text: 'So do not fear, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you.', reference: 'Isaiah 41:10', theme: 'strength' },
  { text: 'The Lord is my strength and my shield; my heart trusts in him, and he helps me.', reference: 'Psalm 28:7', theme: 'strength' },
  { text: 'He gives strength to the weary and increases the power of the weak.', reference: 'Isaiah 40:29', theme: 'strength' },

  // Fear
  { text: 'God is our refuge and strength, an ever-present help in trouble.', reference: 'Psalm 46:1', theme: 'fear' },
  { text: 'Even though I walk through the darkest valley, I will fear no evil, for you are with me.', reference: 'Psalm 23:4', theme: 'fear' },
  { text: 'When I am afraid, I put my trust in you.', reference: 'Psalm 56:3', theme: 'fear' },
  { text: 'For the Spirit God gave us does not make us timid, but gives us power, love and self-discipline.', reference: '2 Timothy 1:7', theme: 'fear' },

  // Hope
  { text: 'For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.', reference: 'Jeremiah 29:11', theme: 'hope' },
  { text: 'May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope.', reference: 'Romans 15:13', theme: 'hope' },
  { text: 'But those who hope in the Lord will renew their strength.', reference: 'Isaiah 40:31', theme: 'hope' },
  { text: 'We have this hope as an anchor for the soul, firm and secure.', reference: 'Hebrews 6:19', theme: 'hope' },

  // Wisdom
  { text: 'If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault.', reference: 'James 1:5', theme: 'wisdom' },
  { text: 'Trust in the Lord with all your heart and lean not on your own understanding.', reference: 'Proverbs 3:5', theme: 'wisdom' },
  { text: 'Your word is a lamp for my feet, a light on my path.', reference: 'Psalm 119:105', theme: 'wisdom' },

  // Endurance
  { text: 'Come to me, all you who are weary and burdened, and I will give you rest.', reference: 'Matthew 11:28', theme: 'endurance' },
  { text: 'Let us not become weary in doing good, for at the proper time we will reap a harvest if we do not give up.', reference: 'Galatians 6:9', theme: 'endurance' },
  { text: 'I have learned, in whatever state I am, to be content.', reference: 'Philippians 4:11', theme: 'endurance' },

  // Love
  { text: 'Love never fails.', reference: '1 Corinthians 13:8', theme: 'love' },
  { text: 'And now these three remain: faith, hope and love. But the greatest of these is love.', reference: '1 Corinthians 13:13', theme: 'love' },
  { text: 'There is no fear in love. But perfect love drives out fear.', reference: '1 John 4:18', theme: 'love' },
  { text: 'Love is patient, love is kind.', reference: '1 Corinthians 13:4', theme: 'love' },

  // God's Presence
  { text: 'The Lord is my shepherd, I lack nothing.', reference: 'Psalm 23:1', theme: 'presence' },
  { text: 'Even there your hand will guide me, your right hand will hold me fast.', reference: 'Psalm 139:10', theme: 'presence' },
  { text: 'Surely I am with you always, to the very end of the age.', reference: 'Matthew 28:20', theme: 'presence' },
  { text: 'Where can I go from your Spirit? Where can I flee from your presence?', reference: 'Psalm 139:7', theme: 'presence' },

  // Comfort
  { text: 'Praise be to the God and Father of our Lord Jesus Christ, the Father of compassion and the God of all comfort.', reference: '2 Corinthians 1:3', theme: 'comfort' },
  { text: 'As a mother comforts her child, so will I comfort you.', reference: 'Isaiah 66:13', theme: 'comfort' },
  { text: 'Cast all your anxiety on him because he cares for you.', reference: '1 Peter 5:7', theme: 'comfort' },
  { text: 'He will wipe every tear from their eyes.', reference: 'Revelation 21:4', theme: 'comfort' },
]

export function getVerseByTheme(theme: VerseTheme): BibleVerse | undefined {
  const themed = verses.filter(v => v.theme === theme)
  if (themed.length === 0) return undefined
  return themed[Math.floor(Math.random() * themed.length)]
}

export function getVerseForPage(page: string): BibleVerse | undefined {
  const pageThemes: Record<string, VerseTheme> = {
    home: 'peace',
    crisis: 'fear',
    week: 'strength',
    timeline: 'endurance',
    money: 'wisdom',
    accounts: 'wisdom',
    documents: 'wisdom',
    employer: 'endurance',
    property: 'presence',
    people: 'love',
    letters: 'love',
    incapacitated: 'presence',
    wishes: 'hope',
    overwhelmed: 'comfort',
    settings: 'peace',
  }
  const theme = pageThemes[page] ?? 'peace'
  return getVerseByTheme(theme)
}

export const contextVerses: Record<string, BibleVerse> = {
  overwhelmed: { text: 'Come to me, all you who are weary and burdened, and I will give you rest.', reference: 'Matthew 11:28', theme: 'endurance' },
  crisis: { text: 'God is our refuge and strength, an ever-present help in trouble.', reference: 'Psalm 46:1', theme: 'fear' },
  home: { text: 'Be still, and know that I am God.', reference: 'Psalm 46:10', theme: 'peace' },
  letters: { text: 'Love never fails.', reference: '1 Corinthians 13:8', theme: 'love' },
  grief: { text: 'The Lord is close to the brokenhearted and saves those who are crushed in spirit.', reference: 'Psalm 34:18', theme: 'grief' },
  wishes: { text: 'Even though I walk through the darkest valley, I will fear no evil, for you are with me.', reference: 'Psalm 23:4', theme: 'fear' },
}
