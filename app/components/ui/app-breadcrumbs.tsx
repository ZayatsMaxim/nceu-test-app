"use client";

import { Breadcrumbs, Link, Typography } from "@mui/material";
import NextLink from "next/link";

type Crumb = {
  label: string;
  to?: string;
};

type AppBreadcrumbsProps = {
  items: Crumb[];
};

export default function AppBreadcrumbs({ items }: AppBreadcrumbsProps) {
  return (
    <Breadcrumbs sx={{ mb: 2 }}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        if (!isLast && item.to) {
          return (
            <Link
              key={`${item.label}-${index}`}
              component={NextLink}
              underline="hover"
              color="inherit"
              href={item.to}
            >
              {item.label}
            </Link>
          );
        }

        return (
          <Typography key={`${item.label}-${index}`} color="text.primary">
            {item.label}
          </Typography>
        );
      })}
    </Breadcrumbs>
  );
}
