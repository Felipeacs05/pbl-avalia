import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AttendanceTableView } from "@/components/features/attendance/AttendanceTableView";
import { AttendanceList } from "@/components/features/attendance/AttendanceList";
import { TABLE_VIEW_MAX_STUDENTS } from "@/components/features/attendance/AttendancePanel";
import type { AttendanceRow } from "@/types/attendance";
import { getRoomHueBgClass, getRoomHueIndex, ROOM_HUE_COUNT } from "@/utils/roomColor";

function makeRows(count: number): AttendanceRow[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `stu-${idx + 1}`,
    name: `Aluno ${idx + 1}`,
    status: idx % 2 === 0 ? "PRESENT" : null,
    recordedAt: null,
    isSaving: false,
    tags: [],
  }));
}

function SwitchableSessionHarness({
  initialCount,
  onChangeStatus = vi.fn().mockResolvedValue(undefined),
  onSaveRole = vi.fn(),
  onUpdateTags = vi.fn(),
}: {
  initialCount: number;
  onChangeStatus?: (id: string, status: "PRESENT" | "ABSENT" | "LATE" | "JUSTIFIED") => Promise<void>;
  onSaveRole?: (id: string, role: "COORDINATOR" | "BOARD_SECRETARY" | "TABLE_SECRETARY" | null, extra: number | null) => void;
  onUpdateTags?: (id: string, tags: string[]) => void;
}) {
  const [count, setCount] = useState(initialCount);
  const [selectedId, setSelectedId] = useState<string | null>("stu-1");
  const rows = makeRows(count);
  const isTable = rows.length > 0 && rows.length <= TABLE_VIEW_MAX_STUDENTS;

  return (
    <div>
      <button type="button" onClick={() => setCount(12)}>Set 12</button>
      <button type="button" onClick={() => setCount(13)}>Set 13</button>
      {isTable ? (
        <AttendanceTableView
          students={rows}
          dateLabel="17/11"
          error={null}
          selectedStudentId={selectedId}
          onSelectStudent={setSelectedId}
          onChangeStatus={onChangeStatus}
          onSaveRole={onSaveRole}
          onUpdateTags={onUpdateTags}
        />
      ) : (
        <div>
          <p role="status">Mais de 12 alunos: exibindo em lista</p>
          <AttendanceList
            students={rows}
            error={null}
            onChangeStatus={onChangeStatus}
            onSaveRole={onSaveRole}
            onUpdateTags={onUpdateTags}
          />
        </div>
      )}
    </div>
  );
}

describe("[Design Refresh] Mesa redonda da sessão (<= 12) vs Lista (> 12)", () => {
  it("Deve renderizar a mesa redonda quando há exatamente 12 alunos", () => {
    render(<SwitchableSessionHarness initialCount={12} />);

    expect(screen.getByTestId("session-table-view")).toBeInTheDocument();
    expect(screen.queryByText(/Mais de 12 alunos/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Lugar 12, Aluno 12/i })).toBeInTheDocument();
  });

  it("Deve alternar automaticamente para a lista com aviso discreto quando há 13 alunos", () => {
    render(<SwitchableSessionHarness initialCount={13} />);

    expect(screen.queryByTestId("session-table-view")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Mais de 12 alunos: exibindo em lista");
    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("Deve preservar o aluno selecionado na transição 12 -> 13 -> 12", async () => {
    const user = userEvent.setup();
    render(<SwitchableSessionHarness initialCount={12} />);

    await user.click(screen.getByRole("button", { name: /Lugar 5, Aluno 5/i }));
    expect(screen.getByLabelText("Aluno selecionado na sessão")).toHaveTextContent("Aluno 5");

    await user.click(screen.getByRole("button", { name: "Set 13" }));
    expect(screen.queryByTestId("session-table-view")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Set 12" }));
    expect(screen.getByTestId("session-table-view")).toBeInTheDocument();
    expect(screen.getByLabelText("Aluno selecionado na sessão")).toHaveTextContent("Aluno 5");
  });

  it("Deve acionar os mesmos handlers de presença e tags pela mesa redonda", async () => {
    const user = userEvent.setup();
    const onChangeStatus = vi.fn().mockResolvedValue(undefined);
    const onUpdateTags = vi.fn();

    render(
      <SwitchableSessionHarness
        initialCount={6}
        onChangeStatus={onChangeStatus}
        onUpdateTags={onUpdateTags}
      />,
    );

    const panel = within(screen.getByLabelText("Aluno selecionado na sessão"));
    await user.click(panel.getByRole("button", { name: /Presença de Aluno 1/i }));
    const statusDialog = within(screen.getByRole("dialog"));
    await user.click(statusDialog.getByRole("button", { name: "Atraso" }));
    await user.click(statusDialog.getByRole("button", { name: "Confirmar" }));

    expect(onChangeStatus).toHaveBeenCalledWith("stu-1", "LATE");

    await user.click(panel.getByRole("button", { name: /Tags de Aluno 1/i }));
    const tagsDialog = within(screen.getByRole("dialog"));
    await user.click(tagsDialog.getByRole("button", { name: "+Participativo" }));
    await user.click(tagsDialog.getByRole("button", { name: "Salvar Tags" }));

    expect(onUpdateTags).toHaveBeenCalledWith("stu-1", ["Participativo"]);
  });

  it("Deve navegar entre cadeiras usando setas do teclado", async () => {
    const user = userEvent.setup();
    render(<SwitchableSessionHarness initialCount={6} />);

    const firstChair = screen.getByRole("button", { name: /Lugar 1, Aluno 1/i });
    firstChair.focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByLabelText("Aluno selecionado na sessão")).toHaveTextContent("Aluno 2");
  });
});

describe("[Design Refresh] Cores determinísticas de salas (3, 8, 15 e 30 salas)", () => {
  it.each([3, 8, 15, 30])("Deve atribuir matizes determinísticos e válidos para %i salas", (count) => {
    const codes = Array.from({ length: count }, (_, i) => `EXA${100 + i}`);
    const firstPass = codes.map((c) => getRoomHueBgClass(c));
    const secondPass = codes.map((c) => getRoomHueBgClass(c));

    expect(firstPass).toEqual(secondPass);
    codes.forEach((c) => {
      const idx = getRoomHueIndex(c);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(ROOM_HUE_COUNT);
      expect(getRoomHueBgClass(c)).toMatch(/^bg-room-[0-7]$/);
    });
  });
});
