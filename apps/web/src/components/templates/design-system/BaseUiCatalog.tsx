"use client";

import { Bold, CircleDot, Italic, Plus, Settings } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/molecules/Accordion";
import { Avatar, AvatarFallback } from "@/components/atoms/Avatar";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { ButtonGroup } from "@/components/molecules/ButtonGroup";
import { Card } from "@/components/atoms/Card";
import { Carousel } from "@/components/organisms/Carousel";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/molecules/ContextMenu";
import { DescriptionList } from "@/components/molecules/DescriptionList";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/molecules/DropdownMenu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/molecules/HoverCard";
import { Kbd } from "@/components/atoms/Kbd";
import { ListGroup, ListGroupItem } from "@/components/molecules/ListGroup";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/molecules/Menubar";
import { Progress } from "@/components/atoms/Progress";
import { ScrollArea } from "@/components/molecules/ScrollArea";
import { Separator } from "@/components/atoms/Separator";
import { Slider } from "@/components/atoms/Slider";
import { Toggle } from "@/components/atoms/Toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/atoms/ToggleGroup";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/molecules/Tabs";
import {
  ComponentExample,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

export function BaseUiCatalog() {
  return (
    <ShowcasePage
      description="Primitive and composed UI elements for admin interfaces."
      title="Base UI"
    >
      <section className="grid gap-4 xl:grid-cols-2">
        <ComponentExample
          code={'import { Button, Badge, Card } from "@/components";'}
          description="Buttons, badges, progress, avatars, and keyboard tokens."
          title="Actions and indicators"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button>
                <Plus aria-hidden className="h-4 w-4" />
                Primary
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="danger">Danger</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="success">Success</Badge>
              <Badge tone="warning">Warning</Badge>
              <Avatar>
                <AvatarFallback>AU</AvatarFallback>
              </Avatar>
              <Kbd>⌘K</Kbd>
            </div>
            <Progress value={72} />
          </div>
        </ComponentExample>

        <ComponentExample
          description="Base, pills, justified, and vertical-like tab usage."
          title="Tabs variants"
        >
          <Tabs defaultValue="overview">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">Overview content</TabsContent>
            <TabsContent value="profile">Profile content</TabsContent>
            <TabsContent value="settings">Settings content</TabsContent>
          </Tabs>
        </ComponentExample>

        <ComponentExample title="Accordion and lists">
          <Accordion collapsible type="single">
            <AccordionItem value="item-1">
              <AccordionTrigger>What is included?</AccordionTrigger>
              <AccordionContent>
                Admin-ready primitives, forms, tables, charts, and templates.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>Can this be extended?</AccordionTrigger>
              <AccordionContent>
                Add new variants only when a repeated product need exists.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <Separator className="my-4" />
          <ListGroup>
            <ListGroupItem>List group item</ListGroupItem>
            <ListGroupItem>Another item</ListGroupItem>
          </ListGroup>
        </ComponentExample>

        <ComponentExample title="Menus and hover content">
          <div className="flex flex-wrap gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary">Menu</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Open</DropdownMenuItem>
                <DropdownMenuItem>Export</DropdownMenuItem>
                <DropdownMenuItem>Archive</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Menubar>
              <MenubarMenu>
                <MenubarTrigger>File</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem>New record</MenubarItem>
                  <MenubarItem>Export</MenubarItem>
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button variant="secondary">Hover card</Button>
              </HoverCardTrigger>
              <HoverCardContent>
                <p className="text-sm leading-6">
                  Useful for compact account, object, or metric summaries.
                </p>
              </HoverCardContent>
            </HoverCard>
            <ContextMenu>
              <ContextMenuTrigger className="rounded-lg border border-dashed border-border px-4 py-2 text-sm">
                Right click area
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem>Edit</ContextMenuItem>
                <ContextMenuItem>Duplicate</ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          </div>
        </ComponentExample>

        <ComponentExample title="Toggle controls and slider">
          <div className="space-y-4">
            <ButtonGroup>
              <Button size="sm" variant="ghost">
                Day
              </Button>
              <Button size="sm" variant="ghost">
                Week
              </Button>
              <Button size="sm" variant="ghost">
                Month
              </Button>
            </ButtonGroup>
            <ToggleGroup type="multiple">
              <ToggleGroupItem value="bold">
                <Bold aria-hidden className="h-4 w-4" />
              </ToggleGroupItem>
              <ToggleGroupItem value="italic">
                <Italic aria-hidden className="h-4 w-4" />
              </ToggleGroupItem>
            </ToggleGroup>
            <Toggle aria-label="Toggle setting" variant="outline">
              <Settings aria-hidden className="h-4 w-4" />
              Toggle
            </Toggle>
            <Slider defaultValue={[48]} max={100} step={1} />
          </div>
        </ComponentExample>

        <ComponentExample title="Scroll area, description list, carousel">
          <div className="space-y-4">
            <ScrollArea className="h-28 rounded-lg border border-border p-3">
              <div className="space-y-2">
                {Array.from({ length: 8 }, (_, index) => (
                  <p className="text-sm" key={index}>
                    Scrollable row {index + 1}
                  </p>
                ))}
              </div>
            </ScrollArea>
            <DescriptionList
              items={[
                { term: "Status", description: "Ready" },
                { term: "Owner", description: "Admin team" },
              ]}
            />
            <Carousel
              items={[1, 2, 3].map((item) => (
                <Card className="grid h-32 place-items-center p-4" key={item}>
                  <CircleDot aria-hidden className="h-5 w-5 text-primary" />
                  Slide {item}
                </Card>
              ))}
            />
          </div>
        </ComponentExample>
      </section>
    </ShowcasePage>
  );
}
