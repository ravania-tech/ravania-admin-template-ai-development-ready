"use client";

import { Bell, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/atoms/Button";
import { Checkbox } from "@/components/atoms/Checkbox";
import { Input } from "@/components/atoms/Input";
import { Label } from "@/components/atoms/Label";
import { Switch } from "@/components/atoms/Switch";
import { Textarea } from "@/components/atoms/Textarea";
import { CheckboxGroup } from "@/components/molecules/CheckboxGroup";
import { Combobox } from "@/components/molecules/Combobox";
import { CurrencyInput } from "@/components/molecules/CurrencyInput";
import { DatePicker } from "@/components/molecules/DatePicker";
import { DateRangePicker } from "@/components/molecules/DateRangePicker";
import { Fieldset, Legend } from "@/components/molecules/Fieldset";
import { FileUpload } from "@/components/molecules/FileUpload";
import { FormActions } from "@/components/molecules/FormActions";
import { FormField } from "@/components/molecules/FormField";
import { ImageUpload } from "@/components/molecules/ImageUpload";
import { MultiSelect } from "@/components/molecules/MultiSelect";
import { NumberInput } from "@/components/molecules/NumberInput";
import { OtpInput } from "@/components/molecules/OtpInput";
import { PhoneInput } from "@/components/molecules/PhoneInput";
import { RadioCardGroup } from "@/components/molecules/RadioCardGroup";
import { SearchSelect } from "@/components/molecules/SearchSelect";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/molecules/Select";
import { TagInput } from "@/components/molecules/TagInput";
import { TimePicker } from "@/components/molecules/TimePicker";
import { BusinessDateInput } from "@/components/molecules/BusinessDateInput";
import { DateTimeInput } from "@/components/molecules/DateTimeInput";
import { ExactDecimalInput } from "@/components/molecules/ExactDecimalInput";
import { RichTextEditor } from "@/components/organisms/RichTextEditor";
import {
  ComponentExample,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

const options = [
  { label: "Admin", value: "admin" },
  { label: "Viewer", value: "viewer" },
  { label: "Operator", value: "operator" },
];

export function FormsCatalog() {
  const [tags, setTags] = useState(["internal", "priority"]);
  const [multi, setMulti] = useState(["admin", "viewer"]);
  const [checkboxes, setCheckboxes] = useState(["admin"]);
  const [radio, setRadio] = useState("secure");
  const [otp, setOtp] = useState("");
  const [number, setNumber] = useState(3);
  const [searchSelection, setSearchSelection] = useState("viewer");
  const [remoteSelection, setRemoteSelection] = useState("record-42");
  const [invalidDecimalSubmitted, setInvalidDecimalSubmitted] = useState(false);

  return (
    <ShowcasePage
      description="Validation-ready form controls for operational admin workflows."
      title="Forms"
    >
      <section className="grid gap-4 xl:grid-cols-2">
        <ComponentExample title="Basic fields">
          <div className="grid gap-4">
            <FormField
              htmlFor="input"
              label="Input"
              hint="Use helper text for clarity."
              required
            >
              <Input id="input" placeholder="Text input" required />
            </FormField>
            <FormField htmlFor="textarea" label="Textarea (optional)">
              <Textarea id="textarea" placeholder="Long-form text" />
            </FormField>
            <div className="grid gap-3 sm:grid-cols-2">
              <CurrencyInput currency="USD" placeholder="1,000.00" />
              <PhoneInput countryCode="+62" placeholder="812 0000 0000" />
            </div>
          </div>
        </ComponentExample>

        <ComponentExample title="Selection controls">
          <div className="grid gap-4">
            <Select defaultValue="admin">
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Combobox options={options} value="viewer" />
            <FormField htmlFor="search-select" label="Search select" required>
              <SearchSelect
                id="search-select"
                onValueChange={setSearchSelection}
                options={options}
                required
                value={searchSelection}
              />
            </FormField>
            <MultiSelect
              onValueChange={setMulti}
              options={options}
              value={multi}
            />
            <TagInput onValueChange={setTags} value={tags} />
          </div>
        </ComponentExample>

        <ComponentExample title="Adaptive and remote selection">
          <div className="grid max-w-xs gap-4">
            <Select defaultValue="long">
              <SelectTrigger aria-label="Long label example">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="long">
                  A deliberately long option label that remains usable on narrow
                  viewports
                </SelectItem>
              </SelectContent>
            </Select>
            <SearchSelect
              ariaLabel="Remote record"
              loadOptions={async (query, page, signal) => {
                await new Promise((resolve, reject) => {
                  const timer = window.setTimeout(resolve, 80);
                  signal.addEventListener("abort", () => {
                    window.clearTimeout(timer);
                    reject(new DOMException("Aborted", "AbortError"));
                  });
                });
                return {
                  items: [
                    {
                      value: `record-${page}`,
                      label: `Remote result ${page}${query ? ` for ${query}` : ""}`,
                    },
                  ],
                  hasMore: page < 2,
                };
              }}
              onValueChange={setRemoteSelection}
              selectedOption={{
                value: "record-42",
                label: "Hydrated selected record with a long descriptive label",
              }}
              value={remoteSelection}
            />
          </div>
        </ComponentExample>

        <ComponentExample title="Date, time, number, OTP">
          <div className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <DatePicker />
              <DateRangePicker />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TimePicker />
              <NumberInput onValueChange={setNumber} value={number} />
            </div>
            <OtpInput onValueChange={setOtp} value={otp} />
            <div className="grid gap-3 sm:grid-cols-3">
              <BusinessDateInput
                aria-label="Business date"
                defaultValue="2026-08-21"
              />
              <DateTimeInput
                aria-label="Date and time"
                defaultValue="2026-08-21T09:00:00Z"
                name="catalog_timestamp"
              />
              <ExactDecimalInput
                aria-label="Exact decimal"
                defaultValue="1234567890.125"
                name="catalog_decimal"
              />
            </div>
            <form
              className="grid max-w-xs gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                setInvalidDecimalSubmitted(true);
              }}
            >
              <ExactDecimalInput
                aria-label="Initially invalid exact decimal"
                defaultValue="12.345"
                maximumFractionDigits={2}
                name="catalog_invalid_decimal"
                required
              />
              <Button type="submit" variant="secondary">
                Submit invalid decimal example
              </Button>
              {invalidDecimalSubmitted ? (
                <p>Invalid decimal form submitted</p>
              ) : null}
            </form>
          </div>
        </ComponentExample>

        <ComponentExample title="Groups and switches">
          <div className="grid gap-4">
            <CheckboxGroup
              onValueChange={setCheckboxes}
              options={options}
              value={checkboxes}
            />
            <RadioCardGroup
              onValueChange={setRadio}
              options={[
                {
                  label: "Secure",
                  value: "secure",
                  description: "Use strict settings for production.",
                  icon: ShieldCheck,
                },
                {
                  label: "Notify",
                  value: "notify",
                  description: "Send alerts for important events.",
                  icon: Bell,
                },
              ]}
              value={radio}
            />
            <Label className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
              <span>Enable notifications</span>
              <Switch defaultChecked />
            </Label>
            <Label className="flex items-center gap-2">
              <Checkbox defaultChecked />
              Accept policy
            </Label>
          </div>
        </ComponentExample>

        <ComponentExample title="Upload controls">
          <div className="grid gap-4">
            <FileUpload />
            <ImageUpload />
          </div>
        </ComponentExample>

        <ComponentExample title="Rich text and form actions">
          <Fieldset>
            <Legend>Content</Legend>
            <RichTextEditor placeholder="Write announcement content" />
            <FormActions className="mt-4">
              <Button variant="secondary">Cancel</Button>
              <Button>Save</Button>
            </FormActions>
          </Fieldset>
        </ComponentExample>
      </section>
    </ShowcasePage>
  );
}
