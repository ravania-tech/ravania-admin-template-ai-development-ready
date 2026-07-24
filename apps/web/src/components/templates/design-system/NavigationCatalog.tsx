import Link from "next/link";
import { Settings, Users } from "lucide-react";

import { Button } from "@/components/atoms/Button";
import { Breadcrumbs } from "@/components/molecules/Breadcrumbs";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/components/molecules/NavigationMenu";
import { Pagination } from "@/components/molecules/Pagination";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/molecules/Tabs";
import { CommandPalette } from "@/components/organisms/CommandPalette";
import { NotificationMenu } from "@/components/organisms/NotificationMenu";
import { ThemeToggle } from "@/components/organisms/ThemeToggle";
import { UserMenu } from "@/components/organisms/UserMenu";
import {
  ComponentExample,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

export function NavigationCatalog() {
  return (
    <ShowcasePage
      description="Navigation primitives for dashboards, detail flows, and shell controls."
      title="Navigation"
    >
      <section className="grid gap-4 xl:grid-cols-2">
        <ComponentExample title="Breadcrumbs and pagination">
          <div className="space-y-4">
            <Breadcrumbs
              items={[
                { label: "Dashboard", href: "/dashboard" },
                { label: "Users", href: "/users" },
                { label: "Profile" },
              ]}
            />
            <Pagination page={2} pageCount={8} />
          </div>
        </ComponentExample>

        <ComponentExample title="Shell actions">
          <div className="flex flex-wrap items-center gap-2">
            <CommandPalette />
            <NotificationMenu />
            <ThemeToggle />
            <UserMenu />
          </div>
        </ComponentExample>

        <ComponentExample title="Navigation menu">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Management</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-72 gap-2">
                    <NavigationMenuLink asChild>
                      <Link
                        className="rounded-md p-3 hover:bg-surface-muted"
                        href="/users"
                      >
                        <Users aria-hidden className="mb-2 h-4 w-4" />
                        Users
                      </Link>
                    </NavigationMenuLink>
                    <NavigationMenuLink asChild>
                      <Link
                        className="rounded-md p-3 hover:bg-surface-muted"
                        href="/settings"
                      >
                        <Settings aria-hidden className="mb-2 h-4 w-4" />
                        Settings
                      </Link>
                    </NavigationMenuLink>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
            <NavigationMenuViewport />
          </NavigationMenu>
        </ComponentExample>

        <ComponentExample title="Tabs and action links">
          <Tabs defaultValue="line">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="line">Line</TabsTrigger>
              <TabsTrigger value="pills">Pills</TabsTrigger>
              <TabsTrigger value="vertical">Vertical</TabsTrigger>
            </TabsList>
            <TabsContent value="line">
              Use for related content on a single page.
            </TabsContent>
            <TabsContent value="pills">
              Use for dashboard quick filters.
            </TabsContent>
            <TabsContent value="vertical">
              Use in settings and profile surfaces.
            </TabsContent>
          </Tabs>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild variant="secondary">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/users">Users</Link>
            </Button>
          </div>
        </ComponentExample>
      </section>
    </ShowcasePage>
  );
}
