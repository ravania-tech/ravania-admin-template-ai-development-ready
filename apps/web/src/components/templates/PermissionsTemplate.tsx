import { Button } from "@/components/atoms/Button";
import { Alert, AlertDescription, AlertTitle } from "@/components/molecules/Alert";
import { PageHeader } from "@/components/molecules/PageHeader";
import { PermissionMatrix } from "@/components/organisms/PermissionMatrix";
import { permissionGroups } from "@/config/demo-data";

export function PermissionsTemplate() {
  return (
    <div className="space-y-6">
      <PageHeader
        action={<Button variant="secondary">Review changes</Button>}
        description="Review access capabilities by resource and action."
        title="Permissions"
      />
      <Alert tone="info">
        <AlertTitle>Permission matrix</AlertTitle>
        <AlertDescription>
          This view demonstrates how role permissions can be grouped before
          connecting live role data.
        </AlertDescription>
      </Alert>
      <PermissionMatrix groups={permissionGroups} />
    </div>
  );
}
