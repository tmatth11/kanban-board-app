import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function FAQ() {
    return (
        <section className="mx-auto max-w-4xl pb-24 md:pb-32 lg:pb-40">
            <div className="mb-10 text-center">
                <h2 className="mb-4 text-3xl font-semibold md:text-4xl">
                    Frequently Asked Questions
                </h2>
                <p className="text-muted-foreground">
                    These are some of the questions you might have.
                </p>
            </div>
            <Accordion 
                defaultValue={["price"]}
                className="max-w-lg mx-auto bg-secondary rounded-md p-2"
            >
                <AccordionItem value="price">
                    <AccordionTrigger>What do I owe you?</AccordionTrigger>
                    <AccordionContent>
                        Nothing! It&apos;s for free!
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="kanban">
                    <AccordionTrigger>What is a Kanban board?</AccordionTrigger>
                    <AccordionContent>
                        A Kanban board is a visual tool to track your tasks as they move throughout the stages, or columns, of your workflow. This one in particular consists of as many columns as you want to have, where you can click and drag your tasks between them.
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="mistkae">
                    <AccordionTrigger>What if I make a mistake on a board, task, or column?</AccordionTrigger>
                    <AccordionContent>
                        No worries! You&apos;ll be given the opportunity to update or delete your mistakes on any board, column, task, or subtask.
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </section>
    );
}
