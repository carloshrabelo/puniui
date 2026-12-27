// Showcase sample: a teacher's profile page, with photos, classes, reviews, a career timeline and questions.
import { CalendarCheckIcon, GraduationCapIcon, MedalIcon, MicrophoneStageIcon, StarIcon, TrophyIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Accordion, AccordionGroup } from '../../../components/ui/accordion'
import { Avatar } from '../../../components/ui/avatar'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { Carousel } from '../../../components/ui/carousel'
import { Chip } from '../../../components/ui/chip'
import { Descriptions } from '../../../components/ui/descriptions'
import { Image } from '../../../components/ui/image'
import { Rating } from '../../../components/ui/rating'
import { Tabs } from '../../../components/ui/tabs'
import { Tag, TagGroup } from '../../../components/ui/tag'
import { Timeline, TimelineItem } from '../../../components/ui/timeline'
import { photo } from '../photos'

type TabId = 'about' | 'classes' | 'reviews'

const CLASSES = [
  { name: 'Kizomba foundations', level: 'Beginners', when: 'Saturdays 16:00', length: '75 min', price: 12 },
  { name: 'Semba and musicality', level: 'Improvers', when: 'Saturdays 18:00', length: '75 min', price: 14 },
  { name: 'Urban kiz lab', level: 'Advanced', when: 'Sundays 19:00', length: '90 min', price: 16 },
  { name: 'Private class', level: 'Any level', when: 'By appointment', length: '60 min', price: 45 },
]

const REVIEWS = [
  {
    name: 'Joana Pires',
    rating: 5,
    when: 'December 2026',
    text: 'Marta breaks every move into small steps and never makes you feel slow. After two months I went to my first social and danced all night.',
  },
  {
    name: 'Tom Becker',
    rating: 5,
    when: 'November 2026',
    text: 'The musicality class changed how I listen to semba. Clear, patient and very funny.',
  },
  {
    name: 'Aisha Mensah',
    rating: 4,
    when: 'October 2026',
    text: 'Great technique and warm atmosphere. Saturday classes get full, so book early.',
  },
]

const PHOTOS = [
  { alt: 'Marta leading a Saturday class at Pas de Deux', index: 0 },
  { alt: 'Performing at the Lisbon Kizomba Festival', index: 5 },
  { alt: 'A social dance on the riverside in Belém', index: 1 },
  { alt: 'Teaching a workshop in Porto', index: 3 },
]

const FAQ = [
  {
    q: 'Do I need a partner?',
    a: 'No. We rotate partners during class, and there are usually as many leads as follows. Couples are welcome too.',
  },
  {
    q: 'What should I wear?',
    a: 'Comfortable clothes and shoes with a smooth sole that turns on the floor. Trainers with heavy grip make spins hard.',
  },
  {
    q: 'Can I try a class first?',
    a: 'Yes. Your first group class is half price. Book it as a single class and the discount is applied at the studio.',
  },
  { q: 'Do you teach in English?', a: 'Classes are in Portuguese and English, and Marta also speaks French and Spanish.' },
]

/** A dance teacher's page: cover and photo, rating, follow, tabs with classes and reviews, details and FAQ. */
export function TeacherProfile() {
  const [tab, setTab] = useState<TabId>('about')
  const [following, setFollowing] = useState(false)
  const [booked, setBooked] = useState<string | null>(null)

  const average = REVIEWS.reduce((sum, review) => sum + review.rating, 0) / REVIEWS.length

  const about = (
    <div className="flex flex-col gap-6 pt-4">
      <p className="m-0 max-w-prose leading-relaxed">
        Marta grew up between Luanda and Lisbon and has taught kizomba and semba for twelve years. Her classes start from the connection:
        posture, walking together and listening to the music, before any figure. She runs the Saturday programme at Pas de Deux and travels
        to festivals across Europe.
      </p>
      <Carousel label="Photos of Marta" className="max-w-2xl" slideClassName="aspect-[16/9]">
        {PHOTOS.map(({ alt, index }) => (
          <Image key={alt} src={photo(index, 960, 540)} alt={alt} className="size-full" imgClassName="size-full object-cover" />
        ))}
      </Carousel>
      <section aria-labelledby="teacher-career" className="flex flex-col gap-3">
        <h3 id="teacher-career" className="m-0 font-display text-lg font-bold">
          Career
        </h3>
        <Timeline>
          <TimelineItem icon={<GraduationCapIcon className="size-4" />}>
            <strong>2014 · First classes</strong> in Arroios, teaching friends on Sunday afternoons.
          </TimelineItem>
          <TimelineItem icon={<TrophyIcon className="size-4" />} color="warning">
            <strong>2017 · Winner</strong> of the Lisbon Kizomba Championship, couples.
          </TimelineItem>
          <TimelineItem icon={<CalendarCheckIcon className="size-4" />}>
            <strong>2020 · Saturday programme</strong> at Pas de Deux, from beginners to advanced.
          </TimelineItem>
          <TimelineItem icon={<MicrophoneStageIcon className="size-4" />} color="info">
            <strong>2025 · Guest teacher</strong> at festivals in Paris, Berlin and Warsaw.
          </TimelineItem>
        </Timeline>
      </section>
    </div>
  )

  const classes = (
    <ul className="m-0 grid list-none gap-3 p-0 pt-4 sm:grid-cols-2">
      {CLASSES.map((item) => (
        <li key={item.name}>
          <Card className="flex h-full flex-col gap-3 p-4">
            <div>
              <h3 className="m-0 font-display text-lg font-bold">{item.name}</h3>
              <p className="m-0 text-sm text-muted-foreground">
                {item.level} · {item.when}
              </p>
            </div>
            <TagGroup label={`${item.name} details`} size="small">
              <Tag size="small" value={`€${item.price}`} label={item.name === 'Private class' ? 'per hour' : 'per class'} color="primary" />
              <Tag size="small" value={item.length} />
            </TagGroup>
            <Button
              size="small"
              variant={booked === item.name ? 'secondary' : 'primary'}
              className="mt-auto self-start"
              onClick={() => setBooked(booked === item.name ? null : item.name)}
              aria-pressed={booked === item.name}
            >
              {booked === item.name ? 'Spot held' : 'Hold a spot'}
            </Button>
          </Card>
        </li>
      ))}
    </ul>
  )

  const reviews = (
    <div className="flex flex-col gap-4 pt-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-display text-4xl font-bold">{average.toFixed(1)}</span>
        <Rating value={Math.round(average * 2) / 2} readOnly label={`Average rating: ${average.toFixed(1)} out of 5`} />
        <span className="text-sm text-muted-foreground">{REVIEWS.length} reviews</span>
      </div>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {REVIEWS.map((review) => (
          <li key={review.name}>
            <Card as="article" className="flex flex-col gap-2 p-4">
              <div className="flex items-center gap-3">
                <Avatar name={review.name} size="small" />
                <div className="min-w-0 flex-1">
                  <h3 className="m-0 text-base font-bold">{review.name}</h3>
                  <p className="m-0 text-xs text-muted-foreground">{review.when}</p>
                </div>
                <Rating value={review.rating} readOnly size="small" label={`${review.rating} out of 5`} />
              </div>
              <p className="m-0 leading-relaxed">{review.text}</p>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <div className="rounded-3xl bg-muted p-3 font-sans text-foreground sm:p-6">
      <article
        aria-labelledby="teacher-name"
        className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-2xl border-2 border-b-4 border-border bg-background"
      >
        <div className="relative h-36 sm:h-48">
          <Image src={photo(4, 1600, 400)} alt="" preview={false} className="size-full" imgClassName="size-full object-cover" />
        </div>
        <div className="flex flex-col gap-4 px-4 pb-5 sm:flex-row sm:items-end sm:px-6">
          <Avatar
            name="Marta Silva"
            src={photo(0, 240, 240)}
            size="large"
            className="-mt-12 size-24 border-4 border-background text-2xl sm:size-32"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id="teacher-name" className="m-0 font-display text-3xl font-bold">
              Marta Silva
            </h2>
            <p className="m-0 text-muted-foreground">Kizomba and semba teacher · Lisbon</p>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Rating value={4.5} readOnly size="small" label={`Rated ${average.toFixed(1)} out of 5`} />
              <span className="font-bold">{average.toFixed(1)}</span>
              <span className="text-muted-foreground">({REVIEWS.length} reviews)</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" aria-pressed={following} onClick={() => setFollowing(!following)}>
              {following ? 'Following' : 'Follow'}
            </Button>
            <Button onClick={() => setTab('classes')}>Book a class</Button>
          </div>
        </div>

        <div className="grid gap-6 border-t-2 border-border px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            <Tabs
              label="Profile sections"
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'about', label: 'About', content: about },
                { value: 'classes', label: 'Classes', content: classes },
                { value: 'reviews', label: 'Reviews', content: reviews },
              ]}
            />
            <section aria-labelledby="teacher-faq" className="mt-8 flex flex-col gap-3">
              <h3 id="teacher-faq" className="m-0 font-display text-lg font-bold">
                Questions
              </h3>
              <AccordionGroup exclusive>
                {FAQ.map((item) => (
                  <Accordion key={item.q} summary={item.q}>
                    {item.a}
                  </Accordion>
                ))}
              </AccordionGroup>
            </section>
          </div>

          <aside aria-label="Details" className="flex flex-col gap-4">
            <Descriptions
              title="Details"
              column={1}
              bordered
              size="small"
              items={[
                { label: 'Based in', children: 'Lisbon, Portugal' },
                { label: 'Teaching since', children: '2014' },
                { label: 'Styles', children: 'Kizomba, semba, urban kiz' },
                { label: 'Languages', children: 'Portuguese, English, French, Spanish' },
                { label: 'Studio', children: 'Pas de Deux, Arroios' },
              ]}
            />
            <div className="flex flex-col gap-2">
              <h3 className="m-0 text-sm font-bold">Highlights</h3>
              <div className="flex flex-wrap gap-2">
                <Chip icon={<MedalIcon className="size-4" />}>Champion 2017</Chip>
                <Chip icon={<StarIcon className="size-4" />}>Top rated</Chip>
                <Chip>Beginner friendly</Chip>
              </div>
            </div>
          </aside>
        </div>
      </article>
    </div>
  )
}
