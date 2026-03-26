import { Card, CardContent, Typography } from '@mui/material'

export function StatCard({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <Card>
      <CardContent>
        <Typography color="text.secondary" variant="body2">
          {label}
        </Typography>
        <Typography sx={{ mt: 1 }} variant="h5">
          {value}
        </Typography>
      </CardContent>
    </Card>
  )
}
