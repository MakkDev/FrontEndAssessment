import axios from "axios";
import type { Operation } from "../types/ops";

export const fetchOps = async (): Promise<Operation[]> => {
  const res = await axios.get<Operation[]>(
    "https://frontend-challenge.veryableops.com/"
  );
  return res.data;
};
