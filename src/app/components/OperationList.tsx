"use client";

import { useEffect, useState } from "react";
import {
  Container,
  TextField,
  CircularProgress,
  Alert,
  Box,
  Stack,
} from "@mui/material";
import moment from "moment";
import { fetchOps } from "../services/getOpsData";
import OperationTable from "./OperationTable";
import type { Operation, OperatorSessionData, Session } from "../types/ops";

export default function OperationList() {
  const [operationData, setOperationData] = useState<Operation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sessionsByOperator, setSessionsByOperator] = useState<
    Record<number, OperatorSessionData>
  >({});

  useEffect(() => {
    fetchOps()
      .then((data) => {
        setOperationData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch operations", err);
        setError("Failed to load operations. Please try again later.");
        setLoading(false);
      });

    const raw = localStorage.getItem("checkInData");
    if (raw) {
      try {
        const parsed: Record<number, OperatorSessionData> = JSON.parse(raw);
        setSessionsByOperator(parsed);
      } catch (e) {
        console.error("Invalid checkInData in localStorage, clearing", e);
        localStorage.removeItem("checkInData");
      }
    }
  }, []);

  const saveSessions = (data: Record<number, OperatorSessionData>) => {
    setSessionsByOperator(data);
    localStorage.setItem("checkInData", JSON.stringify(data));
  };

  const handleCheckIn = (operatorId: number) => {
    const currentData = sessionsByOperator[operatorId] || { sessions: [] };
    const sessions = [...(currentData.sessions || [])];

    const lastSession =
      sessions.length > 0 ? sessions[sessions.length - 1] : undefined;

    if (lastSession && lastSession.checkIn && !lastSession.checkOut) {
      alert("You're already checked in!");
      return;
    }

    sessions.push({
      checkIn: moment().utc().format("h:mm a"),
      checkOut: null,
    });

    const newSessionsByOperator = {
      ...sessionsByOperator,
      [operatorId]: { sessions },
    };

    saveSessions(newSessionsByOperator);
  };

  const handleCheckOut = (operatorId: number) => {
    const currentData = sessionsByOperator[operatorId];

    if (
      !currentData ||
      !currentData.sessions ||
      currentData.sessions.length === 0
    ) {
      alert("You're not yet checked in.");
      return;
    }

    const sessions = currentData.sessions.map((s) => ({ ...s }));
    const lastSessionIndex = sessions.length - 1;
    const lastSession = sessions[lastSessionIndex];

    if (lastSession.checkOut) {
      alert("You're not yet checked in.");
      return;
    }

    sessions[lastSessionIndex] = {
      ...lastSession,
      checkOut: moment().utc().format("h:mm a"),
    };

    const newSessionsByOperator = {
      ...sessionsByOperator,
      [operatorId]: { sessions },
    };

    saveSessions(newSessionsByOperator);
  };

  const isOperatorCheckedIn = (operatorId: number): boolean => {
    const data = sessionsByOperator[operatorId];
    if (!data || !data.sessions || data.sessions.length === 0) {
      return false;
    }

    const last = data.sessions[data.sessions.length - 1];
    return !!(last.checkIn && !last.checkOut);
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Stack
      spacing={2}
      sx={{
        width: "100%",
        maxHeight: "100vh",
        overflowY: "auto",
        py: 4,
        alignItems: "center",
      }}
    >
      <Container sx={{}}>
        <TextField
          label="Search by Operator, Op Title, or Public ID"
          variant="outlined"
          fullWidth
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Container>

      {operationData.map((operation) => (
        <OperationTable
          key={operation.opId}
          operation={operation}
          searchTerm={searchTerm}
          onCheckIn={handleCheckIn}
          onCheckOut={handleCheckOut}
          checkedIn={isOperatorCheckedIn}
        />
      ))}
    </Stack>
  );
}
