"use client";

import type { ReactNode } from "react";
import type { PerPage } from "@/lib/types";

interface Props {
  perPage: PerPage;
  pageIndex: number;
  totalPages: number;
  children: ReactNode;
}

export default function A4Page({
  perPage,
  pageIndex,
  totalPages,
  children,
}: Props) {
  return (
    <div className="a4-page">
      <div className={`cards-grid per-${perPage}`}>{children}</div>
      <div className="page-footer no-print">
        第 {pageIndex + 1} / {totalPages} 页
      </div>
    </div>
  );
}
