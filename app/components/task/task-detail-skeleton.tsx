"use client";

import {
  Box,
  Card,
  CardContent,
  Divider,
  Skeleton,
  Stack,
} from "@mui/material";

export default function TaskDetailSkeleton() {
  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems="flex-start"
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
          <Skeleton variant="text" width="45%" height={44} />
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Skeleton
              variant="rectangular"
              width={120}
              height={24}
              sx={{ borderRadius: 12 }}
            />
            <Skeleton
              variant="rectangular"
              width={170}
              height={24}
              sx={{ borderRadius: 12 }}
            />
          </Stack>
        </Stack>

        <Stack direction="row" spacing={1}>
          <Skeleton variant="circular" width={40} height={40} />
          <Skeleton variant="circular" width={40} height={40} />
          <Skeleton variant="circular" width={40} height={40} />
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <Card sx={{ flex: 2 }}>
          <CardContent>
            <Skeleton variant="text" width="30%" height={18} />
            <Skeleton variant="text" width="100%" height={24} sx={{ mt: 1 }} />
            <Skeleton variant="text" width="95%" height={24} sx={{ mt: 0.5 }} />
            <Skeleton variant="text" width="72%" height={24} sx={{ mt: 0.5 }} />
            <Divider sx={{ my: 2 }} />
            <Skeleton variant="text" width="55%" height={18} />
            <Skeleton variant="text" width="50%" height={18} sx={{ mt: 1 }} />
          </CardContent>
        </Card>

        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Stack spacing={1.5}>
              <Skeleton variant="text" width="80%" height={22} />
              <Skeleton variant="text" width="75%" height={22} />
              <Skeleton variant="text" width="85%" height={22} />
              <Skeleton variant="text" width="25%" height={22} />
              <Stack direction="row" spacing={1}>
                <Skeleton variant="rectangular" width={60} height={24} sx={{ borderRadius: 12 }} />
                <Skeleton variant="rectangular" width={72} height={24} sx={{ borderRadius: 12 }} />
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
