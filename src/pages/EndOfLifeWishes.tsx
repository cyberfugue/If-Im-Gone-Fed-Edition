import { Feather, CheckCircle } from 'lucide-react'
import { useEndOfLife, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { Toggle } from '@/components/ui/Toggle'
import { PageHeader } from '@/components/ui/EmptyState'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { contextVerses } from '@/data/verses'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wide mb-3">{title}</h2>
      <Card>{children}</Card>
    </div>
  )
}

export function EndOfLifeWishes() {
  const wishes = useEndOfLife()
  const update = useStore(s => s.updateEndOfLife)

  const filled = [
    wishes.disposition !== 'not_specified',
    !!wishes.memorialStyle,
    !!wishes.churchWishes,
    !!wishes.musicRequests,
    !!wishes.obituaryNotes,
  ].filter(Boolean).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="End of Life Wishes"
        subtitle="What I want you to know for this moment"
        icon={<Feather className="w-5 h-5" />}
      />

      <Card variant="ghost">
        <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed italic font-serif">
          "These are my wishes for the end of my life. I wrote them so you wouldn't have to wonder, and so you could honor what I believed without the burden of guessing."
        </p>
        <div className="flex items-center gap-2 mt-3">
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i < filled ? 'bg-amber-500' : 'bg-stone-200 dark:bg-stone-700'}`} />
            ))}
          </div>
          <p className="text-xs text-stone-400">{filled} of 5 key sections completed</p>
        </div>
      </Card>

      <BibleVerse verse={contextVerses.wishes} />

      {/* Arrangements */}
      <Section title="Arrangements">
        <div className="space-y-4">
          <Select
            label="Disposition preference"
            value={wishes.disposition}
            onChange={e => update({ disposition: e.target.value as any })}
            options={[
              { value: 'not_specified', label: 'Not yet specified' },
              { value: 'burial', label: 'Burial' },
              { value: 'cremation', label: 'Cremation' },
            ]}
          />
          <Textarea
            label="Arrangement details"
            value={wishes.dispositionDetails}
            onChange={e => update({ dispositionDetails: e.target.value })}
            rows={3}
            placeholder="Any specifics about burial location, urn wishes, cemetery preference, etc."
          />
          <Input label="Preferred funeral home (if any)" value={wishes.funeralHomePreference} onChange={e => update({ funeralHomePreference: e.target.value })} />
          <Toggle
            checked={wishes.prearrangementsExist}
            onChange={v => update({ prearrangementsExist: v })}
            label="Pre-arrangements have been made"
          />
          {wishes.prearrangementsExist && (
            <Textarea
              label="Pre-arrangement details"
              value={wishes.prearrangementDetails}
              onChange={e => update({ prearrangementDetails: e.target.value })}
              rows={3}
              placeholder="Where the arrangements are documented, who to contact..."
            />
          )}
        </div>
      </Section>

      {/* Memorial Service */}
      <Section title="Memorial Service">
        <div className="space-y-4">
          <Textarea
            label="Service style and tone"
            value={wishes.memorialStyle}
            onChange={e => update({ memorialStyle: e.target.value })}
            rows={3}
            placeholder="e.g. Simple and personal. Celebration of life over sorrow. Small gathering of close friends and family."
          />
          <Input label="Preferred church or venue" value={wishes.preferredChurch} onChange={e => update({ preferredChurch: e.target.value })} placeholder="e.g. Our home church, graveside only" />
          <Textarea
            label="Church wishes / service notes"
            value={wishes.churchWishes}
            onChange={e => update({ churchWishes: e.target.value })}
            rows={3}
            placeholder="Any specific elements of the service, pastor involvement, scripture readings..."
          />
          <Textarea
            label="Scripture reading requests"
            value={wishes.readingRequests}
            onChange={e => update({ readingRequests: e.target.value })}
            rows={2}
            placeholder="Specific passages or psalms you'd like read..."
          />
        </div>
      </Section>

      {/* Music */}
      <Section title="Music">
        <Textarea
          label="Music and hymns"
          value={wishes.musicRequests}
          onChange={e => update({ musicRequests: e.target.value })}
          rows={4}
          placeholder="Songs, hymns, or music you'd like played. Include any recordings or performances that matter to you."
        />
      </Section>

      {/* Donations */}
      <Section title="Charitable Giving">
        <Textarea
          label="Donations in lieu of flowers"
          value={wishes.donationsInLieuOf}
          onChange={e => update({ donationsInLieuOf: e.target.value })}
          rows={3}
          placeholder="Organizations or causes you'd like people to support in your memory..."
        />
      </Section>

      {/* Obituary */}
      <Section title="Obituary Notes">
        <Textarea
          label="What to say about your life"
          value={wishes.obituaryNotes}
          onChange={e => update({ obituaryNotes: e.target.value })}
          rows={6}
          placeholder="Career, faith, passions, family highlights, what you hope to be remembered for. The funeral home can help shape this — but your own words mean the most."
        />
      </Section>

      {/* Sentimental items */}
      <Section title="Sentimental Items">
        <Textarea
          label="Who gets what — and why"
          value={wishes.sentimentalItems}
          onChange={e => update({ sentimentalItems: e.target.value })}
          rows={5}
          placeholder="Specific items you'd like to go to specific people, along with why it matters. Your watch to your son. Your Bible to your daughter."
        />
      </Section>

      {/* People to notify */}
      <Section title="People to Notify">
        <Textarea
          label="Who should be told"
          value={wishes.peopleToNotify}
          onChange={e => update({ peopleToNotify: e.target.value })}
          rows={4}
          placeholder="Old friends, distant relatives, former colleagues — people who should know but may not be in your immediate circle..."
        />
      </Section>

      {/* Final words */}
      <Section title="Anything Else">
        <Textarea
          label="Final wishes and additional notes"
          value={wishes.additionalWishes}
          onChange={e => update({ additionalWishes: e.target.value })}
          rows={5}
          placeholder="Anything else you want her to know, do, or honor. This space is yours."
        />
      </Section>

      <Card variant="ghost" className="text-center">
        <p className="text-sm text-stone-500 dark:text-stone-400 italic font-serif">
          "Even though I walk through the darkest valley, I will fear no evil, for you are with me."
        </p>
        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">Psalm 23:4</p>
      </Card>
    </div>
  )
}
