import { UserSummary } from "../../api/types";
import { Input, Label, Select } from "../ui/Input";

const OTHER_VALUE = "__other__";

interface AssigneeFieldProps {
  users: UserSummary[];
  assigneeUserId: number | null;
  assigneeFreeText: string | null;
  onChange: (value: { assigneeUserId: number | null; assigneeFreeText: string | null }) => void;
}

export function AssigneeField({
  users,
  assigneeUserId,
  assigneeFreeText,
  onChange,
}: AssigneeFieldProps) {
  const isOther = assigneeUserId === null && assigneeFreeText !== null;
  const selectValue = isOther ? OTHER_VALUE : assigneeUserId?.toString() ?? "";

  return (
    <div>
      <Label htmlFor="assignee">Responsable</Label>
      <Select
        id="assignee"
        value={selectValue}
        onChange={(e) => {
          const value = e.target.value;
          if (value === OTHER_VALUE) {
            onChange({ assigneeUserId: null, assigneeFreeText: "" });
          } else if (value === "") {
            onChange({ assigneeUserId: null, assigneeFreeText: null });
          } else {
            onChange({ assigneeUserId: Number(value), assigneeFreeText: null });
          }
        }}
      >
        <option value="">Sin asignar</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.displayName}
          </option>
        ))}
        <option value={OTHER_VALUE}>Otro...</option>
      </Select>

      {isOther && (
        <Input
          className="mt-2"
          placeholder="Nombre del responsable"
          value={assigneeFreeText ?? ""}
          onChange={(e) => onChange({ assigneeUserId: null, assigneeFreeText: e.target.value })}
        />
      )}
    </div>
  );
}
