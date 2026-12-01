package com.uefs.tfs.avaliasystem.controller;

import com.uefs.tfs.avaliasystem.exception.InvalidWeightSumException;
import com.uefs.tfs.avaliasystem.exception.ResourceNotFoundException;
import com.uefs.tfs.avaliasystem.model.Criterion;
import com.uefs.tfs.avaliasystem.model.PerformanceTable;
import com.uefs.tfs.avaliasystem.model.Problem;
import com.uefs.tfs.avaliasystem.model.Room;
import com.uefs.tfs.avaliasystem.repository.PerformanceTableRepository;
import com.uefs.tfs.avaliasystem.repository.ProblemRepository;
import com.uefs.tfs.avaliasystem.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api/v1/problems/{presetId}/criteria-preset")
@RequiredArgsConstructor
public class CriteriaPresetController {

    private final PerformanceTableRepository performanceTableRepository;
    private final ProblemRepository problemRepository;
    private final RoomRepository roomRepository;

    @PreAuthorize("@roomSecurity.isProblemOrRoomMemberOrOwner(#presetId, authentication)")
    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getPreset(
            @PathVariable UUID presetId,
            Principal principal
    ) {
        UUID requesterId = UUID.fromString(principal.getName());
        Problem problem = problemRepository.findById(presetId).orElse(null);
        Room room = problem == null ? roomRepository.findById(presetId).orElse(null) : null;

        if (problem == null && room == null) {
            throw new ResourceNotFoundException("Problema ou sala não encontrado: " + presetId);
        }

        Room ownerRoom = problem != null ? problem.getRoom() : room;
        if (!roomRepository.existsByIdAndTutorOrActiveMember(ownerRoom.getId(), requesterId)) {
            throw new SecurityException("Apenas o tutor ou membros ativos da sala podem visualizar o pré-set de critérios.");
        }

        Optional<PerformanceTable> tableOpt = problem != null
                ? performanceTableRepository.findFirstByProblemId(presetId)
                : performanceTableRepository.findFirstByRoomId(presetId);

        if (tableOpt.isEmpty() || tableOpt.get().getCriteriaList().isEmpty()) {
            return ResponseEntity.ok(defaultPreset());
        }

        return ResponseEntity.ok(toPresetItems(tableOpt.get()));
    }

    @PutMapping
    @Transactional
    public ResponseEntity<List<Map<String, Object>>> savePreset(
            @PathVariable UUID presetId,
            @RequestBody List<Map<String, Object>> items,
            Principal principal
    ) {
        UUID tutorId = UUID.fromString(principal.getName());

        Problem problem = problemRepository.findById(presetId).orElse(null);
        Room room = problem == null ? roomRepository.findById(presetId).orElse(null) : null;

        if (problem == null && room == null) {
            throw new ResourceNotFoundException("Problema ou sala não encontrado: " + presetId);
        }

        Room ownerRoom = problem != null ? problem.getRoom() : room;
        if (ownerRoom.getTutor() == null || !ownerRoom.getTutor().getId().equals(tutorId)) {
            throw new SecurityException("Apenas o tutor responsável pela sala pode alterar o pré-set de critérios.");
        }

        if (items == null || items.isEmpty()) {
            throw new InvalidWeightSumException("Adicione pelo menos um critério antes de salvar o pré-set.");
        }

        List<Map<String, Object>> weighted = new ArrayList<>();
        boolean selfEnabled = true;
        boolean peerEnabled = true;

        for (Map<String, Object> item : items) {
            boolean isToggle = Boolean.TRUE.equals(item.get("isToggle"));
            if (isToggle) {
                String id = Objects.toString(item.get("id"), "");
                String name = Objects.toString(item.get("name"), "").toLowerCase(Locale.ROOT);
                boolean enabled = !Boolean.FALSE.equals(item.get("enabled"));
                if ("crit_autoavaliacao".equals(id) || name.contains("auto")) {
                    selfEnabled = enabled;
                } else if ("crit_pares".equals(id) || name.contains("par")) {
                    peerEnabled = enabled;
                }
            } else {
                weighted.add(item);
            }
        }

        if (weighted.isEmpty()) {
            throw new InvalidWeightSumException("Adicione pelo menos um critério antes de salvar o pré-set.");
        }

        double totalPct = 0.0;
        for (Map<String, Object> w : weighted) {
            String name = Objects.toString(w.get("name"), "").trim();
            if (name.isEmpty()) {
                throw new InvalidWeightSumException("Todo critério precisa ter um nome.");
            }
            Object rawWeight = w.get("weight");
            double pct = rawWeight instanceof Number n ? n.doubleValue() : -1;
            if (!Double.isFinite(pct) || pct <= 0 || pct > 100) {
                throw new InvalidWeightSumException("Cada critério deve possuir peso entre 1% e 100%.");
            }
            totalPct += pct;
        }

        if (Math.abs(totalPct - 100.0) > 1e-4) {
            long rounded = Math.round(totalPct);
            String label = Math.abs(totalPct - rounded) < 1e-4 ? String.valueOf(rounded) : String.valueOf(totalPct);
            throw new InvalidWeightSumException("A soma dos pesos deve ser 100% (atual: " + label + "%).");
        }

        PerformanceTable table = (problem != null
                ? performanceTableRepository.findFirstByProblemId(presetId)
                : performanceTableRepository.findFirstByRoomId(presetId))
                .orElseGet(() -> {
                    PerformanceTable t = new PerformanceTable();
                    if (problem != null) {
                        t.setProblem(problem);
                        t.setName("Tabela - " + problem.getTitle());
                    } else {
                        t.setRoom(room);
                        t.setName("Tabela - " + room.getName());
                    }
                    return t;
                });

        table.setSelfAssessmentEnabled(selfEnabled);
        table.setPeerAssessmentEnabled(peerEnabled);
        table.getCriteriaList().clear();

        for (Map<String, Object> w : weighted) {
            String name = Objects.toString(w.get("name"), "").trim();
            double pct = ((Number) w.get("weight")).doubleValue();
            Criterion criterion = new Criterion();
            criterion.setName(name);
            criterion.setWeight(pct / 100.0);
            criterion.setPerformanceTable(table);
            table.getCriteriaList().add(criterion);
        }

        PerformanceTable saved = performanceTableRepository.save(table);
        if (problem != null) {
            boolean problemChanged = false;
            if (!selfEnabled && Boolean.TRUE.equals(problem.getSelfAssessmentReleased())) {
                problem.setSelfAssessmentReleased(false);
                problemChanged = true;
            }
            if (!peerEnabled && Boolean.TRUE.equals(problem.getPeerAssessmentReleased())) {
                problem.setPeerAssessmentReleased(false);
                problemChanged = true;
            }
            if (problemChanged) {
                problemRepository.save(problem);
            }
        }
        return ResponseEntity.ok(toPresetItems(saved));
    }

    private List<Map<String, Object>> toPresetItems(PerformanceTable table) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Criterion c : table.getCriteriaList()) {
            double pct = c.getWeight() != null ? Math.round(c.getWeight() * 10000.0) / 100.0 : 0.0;
            boolean isPapel = "papel".equalsIgnoreCase(c.getName() != null ? c.getName().trim() : "");
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", c.getId().toString());
            row.put("name", c.getName());
            row.put("weight", pct == Math.rint(pct) ? (int) pct : pct);
            row.put("isRemovable", !isPapel);
            out.add(row);
        }
        out.add(toggleItem("crit_autoavaliacao", "Auto Avaliação", !Boolean.FALSE.equals(table.getSelfAssessmentEnabled())));
        out.add(toggleItem("crit_pares", "Avaliação em pares", !Boolean.FALSE.equals(table.getPeerAssessmentEnabled())));
        return out;
    }

    private List<Map<String, Object>> defaultPreset() {
        List<Map<String, Object>> out = new ArrayList<>();
        out.add(weightedItem("crit_papel", "Papel", 25, false));
        out.add(weightedItem("crit_participacao", "Participação", 25, true));
        out.add(weightedItem("crit_segmentos", "Segmentos", 25, true));
        out.add(weightedItem("crit_comportamento", "Comportamento", 25, true));
        out.add(toggleItem("crit_autoavaliacao", "Auto Avaliação", true));
        out.add(toggleItem("crit_pares", "Avaliação em pares", true));
        return out;
    }

    private Map<String, Object> weightedItem(String id, String name, int weight, boolean isRemovable) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", id);
        row.put("name", name);
        row.put("weight", weight);
        row.put("isRemovable", isRemovable);
        return row;
    }

    private Map<String, Object> toggleItem(String id, String name, boolean enabled) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", id);
        row.put("name", name);
        row.put("weight", 0);
        row.put("isRemovable", false);
        row.put("isToggle", true);
        row.put("enabled", enabled);
        return row;
    }
}
