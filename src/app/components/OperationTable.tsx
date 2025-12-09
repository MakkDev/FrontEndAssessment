"use client";

import { useState } from "react";
import {
  Box,
  Container,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import moment from "moment";
import OperatorCard from "./OperatorCard";
import type { Operation, Operator } from "../types/ops";

interface OperationTableProps {
  operation: Operation;
  searchTerm: string;
  onCheckIn: (operatorId: number) => void;
  onCheckOut: (operatorId: number) => void;
  checkedIn: (operatorId: number) => boolean;
}

interface SortConfig {
  field: "name" | "opsCompleted" | "reliability" | null;
  direction: "asc" | "desc";
}

export default function OperationTable({
  operation,
  searchTerm,
  onCheckIn,
  onCheckOut,
  checkedIn,
}: OperationTableProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: null,
    direction: "asc",
  });

  const term = searchTerm.toLowerCase().trim();

  const opMatches =
    operation.opTitle.toLowerCase().includes(term) ||
    operation.publicId.toLowerCase().includes(term);

  const nameFilteredOperators = operation.operators.filter((operator) => {
    const fullName = `${operator.firstName} ${operator.lastName}`.toLowerCase();
    return fullName.includes(term);
  });

  if (term && !opMatches && nameFilteredOperators.length === 0) {
    return null;
  }

  const baseOperators: Operator[] =
    term && !opMatches ? nameFilteredOperators : operation.operators;

  const sortedOperators = [...baseOperators].sort((a, b) => {
    if (!sortConfig.field) return 0;

    let aVal: string | number;
    let bVal: string | number;

    if (sortConfig.field === "name") {
      aVal = `${a.firstName} ${a.lastName}`.toLowerCase();
      bVal = `${b.firstName} ${b.lastName}`.toLowerCase();
    } else if (sortConfig.field === "opsCompleted") {
      aVal = a.opsCompleted;
      bVal = b.opsCompleted;
    } else {
      // reliability
      aVal = a.reliability;
      bVal = b.reliability;
    }

    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const handleSort = (field: SortConfig["field"]) => {
    if (!field) return;
    setSortConfig((prev) => {
      if (prev.field === field) {
        return {
          field,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { field, direction: "asc" };
    });
  };

  return (
    <Container sx={{ mb: 4 }}>
      <Container>
        <Box sx={{ fontWeight: "bold", fontSize: 20, textAlign: "left" }}>
          {operation.opTitle}
        </Box>
        <Box textAlign="left">Public ID: {operation.publicId}</Box>
        <Box textAlign="left">
          Operators Needed: {operation.operatorsNeeded}
        </Box>
        <Box textAlign="left">
          Starts: {moment(operation.startTime).utc().format("h:mm a")} &nbsp;
          Ends: {moment(operation.endTime).utc().format("h:mm a")}
        </Box>
      </Container>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell
              onClick={() => handleSort("name")}
              sx={{ cursor: "pointer" }}
            >
              Name
            </TableCell>
            <TableCell
              onClick={() => handleSort("opsCompleted")}
              sx={{ cursor: "pointer" }}
            >
              Ops Completed
            </TableCell>
            <TableCell
              onClick={() => handleSort("reliability")}
              sx={{ cursor: "pointer" }}
            >
              Reliability
            </TableCell>
            <TableCell>Endorsements</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {sortedOperators.map((operator) => (
            <OperatorCard
              key={operator.id}
              operator={operator}
              onCheckIn={onCheckIn}
              onCheckOut={onCheckOut}
              checkedIn={checkedIn}
            />
          ))}
        </TableBody>
      </Table>
    </Container>
  );
}
