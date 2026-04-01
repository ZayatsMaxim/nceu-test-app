"use client";

import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { MenuItem, Select } from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";

export type StatusChipSelectOption = {
  value: string;
  label: string;
  color?: string;
};

type StatusChipSelectProps<TValue extends string> = {
  value: TValue;
  options: Array<StatusChipSelectOption & { value: TValue }>;
  disabled?: boolean;
  onChange: (value: TValue) => void;
};

const getChipLikeStyles = (color?: string): SxProps<Theme> => {
  if (!color) {
    return {
      bgcolor: "#fff",
      color: "text.primary",
      border: (theme) => `1px solid ${theme.palette.divider}`,
      "& .MuiSelect-icon": { color: "text.secondary" },
    };
  }

  return {
    bgcolor: color,
    color: "#fff",
    border: "none",
    "& .MuiSelect-icon": { color: "#fff" },
  };
};

export default function StatusChipSelect<TValue extends string>({
  value,
  options,
  disabled = false,
  onChange,
}: StatusChipSelectProps<TValue>) {
  const selectedOption = options.find((option) => option.value === value);
  const longestLabel = options.reduce(
    (longest, current) => (current.label.length > longest.length ? current.label : longest),
    ""
  );

  const handleChange = (event: SelectChangeEvent<TValue>) => {
    onChange(event.target.value as TValue);
  };

  return (
    <Select
      size="small"
      value={value}
      disabled={disabled}
      onChange={handleChange}
      IconComponent={KeyboardArrowDownIcon}
      sx={{
        minWidth: `calc(${longestLabel.length}ch + 36px)`,
        height: 28,
        borderRadius: 999,
        fontSize: "0.8125rem",
        ...getChipLikeStyles(selectedOption?.color),
        "& .MuiOutlinedInput-notchedOutline": { border: "none" },
        "& .MuiSelect-select": {
          py: 0,
          px: 1.25,
          display: "flex",
          alignItems: "center",
        },
        "& .MuiSelect-icon": {
          color: selectedOption?.color ? "#fff" : "text.secondary",
          right: 6,
          fontSize: 18,
        },
      }}
    >
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </Select>
  );
}
