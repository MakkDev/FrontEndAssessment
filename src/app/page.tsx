import { Stack } from "@mui/material";
import OperationList from "./components/OperationList";

export default function Home() {
  return (
    <Stack
      sx={{
        width: "100%",
        height: "100vh",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <OperationList />
    </Stack>
  );
}
