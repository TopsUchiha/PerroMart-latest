import type { Metadata } from 'next'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Container, PageHeader } from '@/components/shared/page-parts'
import { faqGroups } from '@/data/faq'

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Answers to common questions about PerroMart puppies, orders, delivery and returns.',
}

export default function FaqPage() {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'FAQ' }]} eyebrow="Help" title="Frequently asked questions" />
      <Container className="flex max-w-3xl flex-col gap-12 py-12 md:py-16">
        {faqGroups.map((group) => (
          <section key={group.title} className="flex flex-col gap-4">
            <h2 className="font-serif text-3xl">{group.title}</h2>
            <Accordion>
              {group.items.map((item) => (
                <AccordionItem key={item.q} value={item.q}>
                  <AccordionTrigger className="text-base">{item.q}</AccordionTrigger>
                  <AccordionContent className="leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        ))}
      </Container>
    </>
  )
}
