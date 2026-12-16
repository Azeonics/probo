// Copyright (c) 2025-2026 Probo Inc <hello@probo.com>.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import { clsx } from "clsx";

type Props = {
  className?: string;
  withPicto?: boolean;
};

// Azeonics Comply wordmark. Rendered in currentColor.
export function Logo({ className, withPicto }: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      className={clsx(className, withPicto ? "aspect-[150/24]" : "aspect-[120/20]")}
      viewBox={withPicto ? "0 0 150 24" : "0 0 120 20"}
      role="img"
      aria-label="Azeonics Comply"
    >
      {withPicto && (
        <>
          <rect width="24" height="24" rx="5" fill="currentColor" />
          <text x="12" y="17" textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontSize="14" fontWeight="700" fill="white">A</text>
        </>
      )}
      <text
        x={withPicto ? 30 : 0}
        y={withPicto ? 17 : 15}
        fontFamily="Inter, system-ui, sans-serif"
        fontSize={withPicto ? 14 : 13}
        fontWeight="700"
        fill="currentColor"
      >
        Azeonics Comply
      </text>
    </svg>
  );
}
