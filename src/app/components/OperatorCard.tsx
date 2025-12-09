"use client";

import { Box, Button, Icon, TableCell, TableRow } from "@mui/material";
import type { Operator } from "../types/ops";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AccessTimeFilledIcon from "@mui/icons-material/AccessTimeFilled";
interface OperatorCardProps {
  operator: Operator;
  onCheckIn: (operatorId: number) => void;
  onCheckOut: (operatorId: number) => void;
  checkedIn: (operatorId: number) => boolean;
}

export default function OperatorCard({
  operator,
  onCheckOut,
  onCheckIn,
  checkedIn,
}: OperatorCardProps) {
  const operatorReliabilityPercentage = operator.reliability * 100;

  const renderIcon = () => {
    return checkedIn(operator.id) ? (
      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        <AccessTimeIcon fontSize="large" />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            lineHeight: 2,
            textAlign: "center",
          }}
        >
          <span>Checked</span>
          <span>In</span>
        </Box>
      </Box>
    ) : (
      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        <AccessTimeFilledIcon fontSize="large" />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            lineHeight: 2,
            textAlign: "center",
          }}
        >
          <span>Checked</span>
          <span>Out</span>
        </Box>
      </Box>
    );
  };
  return (
    <TableRow>
      <TableCell>
        {operator.firstName}&nbsp;
        {operator.lastName}
      </TableCell>
      <TableCell>{operator.opsCompleted}</TableCell>
      <TableCell>{operatorReliabilityPercentage}%</TableCell>
      <TableCell>{operator.endorsements.join(", ")}</TableCell>
      <TableCell>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button onClick={() => onCheckIn(operator.id)} variant="contained">
            Check In
          </Button>
          <Button
            onClick={() => onCheckOut(operator.id)}
            color="error"
            variant="outlined"
          >
            Check Out
          </Button>
          {renderIcon()}
        </Box>
      </TableCell>
    </TableRow>
  );
}
