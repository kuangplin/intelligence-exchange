function titleCaseSegment(value: string): string {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return "";
  }

  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}

export function displayNameFromEmail(email: string): string {
  const localPart = email.trim().split("@")[0]?.trim() ?? "";
  const segments = localPart.split(".").map(titleCaseSegment).filter(Boolean);

  if (segments.length === 0) {
    return "Partner";
  }

  return segments.slice(0, 2).join(" ");
}

export function initialsFromDisplayName(displayName: string): string {
  const initials = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return initials || "U";
}

export function firstNameFromDisplayName(displayName: string): string {
  return displayName.trim().split(/\s+/).filter(Boolean)[0] || "Partner";
}
