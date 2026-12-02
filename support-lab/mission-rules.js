(function () {
  "use strict";

  function sameRoute(route, expected) {
    return route.length === expected.length && expected.every((id, index) => route[index] === id);
  }

  function chronologicalIds(events) {
    return [...events].sort((a, b) => Date.parse(a.iso) - Date.parse(b.iso)).map(event => event.id);
  }

  function accountMatches(accounts, filters) {
    const name = filters.name.trim().toLowerCase();
    const workload = filters.workload.trim().toUpperCase();
    return accounts.filter(account =>
      (!name || (account.name + " " + account.alias).toLowerCase().includes(name))
      && (!filters.layout || filters.layout === account.layout)
      && (!workload || workload === account.workload));
  }

  function newestAlert(vpg, alerts) {
    const matches = alerts.filter(alert =>
      alert.kind === "VPG" && alert.name === vpg.name && alert.site === vpg.site && alert.level === vpg.level);
    matches.sort((a, b) => b.time.localeCompare(a.time));
    return matches[0]?.id || "none";
  }

  function isReportValid(file, audit) {
    return audit.manifest.includes(file.vpg) && file.start === audit.start && file.end === audit.end;
  }

  // The simulated export uses Philippine time for every deadline and closure.
  function queueLane(ticket, snapshot) {
    if (ticket.status === "Closed") {
      if (!ticket.closed) return "verify";
      return ticket.closed.slice(0, 10) === snapshot.at.slice(0, 10) ? "closed" : "archive";
    }
    const remaining = Date.parse(ticket.due) - Date.parse(snapshot.at);
    if (remaining < 0) return "overdue";
    if (remaining <= 72 * 60 * 60 * 1000) return "near";
    return "open";
  }

  const checks = {
    timeline(puzzle, submission) {
      const parts = submission.order.trim().toUpperCase().split(/[\s,]+/).filter(Boolean);
      if (!sameRoute(parts, chronologicalIds(puzzle.events))) return "Review all five log IDs and the midnight rollover.";
      if (submission.opening !== puzzle.opening) return "The order is correct. Find the first record that introduces the current work.";
      return "";
    },
    lookup(puzzle, submission) {
      const records = accountMatches(puzzle.accounts, submission.filters);
      if (records.length !== 1 || !submission.selected) return "Narrow the directory to one result, then attach that record.";
      const match = records[0];
      if (match.id !== submission.selected || match.layout !== puzzle.target.layout || match.workload !== puzzle.target.workload) {
        return "That record does not match the current ticket’s layout and exact workload.";
      }
      if (submission.filters.layout !== puzzle.target.layout || submission.filters.workload.trim().toUpperCase() !== puzzle.target.workload) {
        return "Verify the department and full workload in the lookup filters before attaching the account.";
      }
      return "";
    },
    triage(puzzle, submission) {
      if (!puzzle.required.every(id => submission.views.has(id))) {
        return submission.views.size === puzzle.limit
          ? "The budget is spent and the evidence is incomplete. Reset the checks and keep a view for each handoff field."
          : "Collect enough read-only evidence to support all three fields.";
      }
      return sameRoute(submission.fields, puzzle.fields.map(field => field.answer))
        ? "" : "Check the selected failure, affected jobs, and production impact against the evidence.";
    },
    trace(puzzle, paths) {
      return puzzle.routes.every((route, index) => sameRoute(paths[index], route.answer))
        ? "" : "One or both paths do not match the Stage 2 results. Rewind any unsupported hop and check C: and D: separately.";
    },
    schedule(puzzle, order) {
      const total = puzzle.tasks.filter(task => order.includes(task.id)).reduce((sum, task) => sum + task.duration, 0);
      if (total > puzzle.limit) return "The itinerary overruns the reserved visit. Remove work outside the scope.";
      return sameRoute(order, puzzle.answer) ? "" : "Review the four required activities and their dependencies.";
    },
    join(puzzle, links) {
      return puzzle.vpgs.every(vpg => links[vpg.id] === newestAlert(vpg, puzzle.alerts))
        ? "" : "Some links are missing or incorrect. Cross-check the full name, site, severity, and newest eligible time.";
    },
    audit(puzzle, submission) {
      if (puzzle.files.some(file => !submission.status[file.id])) return "Review every file and mark it Accept or Set aside.";
      const accepted = puzzle.files.filter(file => submission.status[file.id] === "accept");
      if (accepted.some(file => !isReportValid(file, puzzle))) return "An accepted report has the wrong VPG or reporting period.";
      const completed = new Set(accepted.map(file => file.vpg));
      if (completed.size !== accepted.length) return "Keep only one report for each VPG. Set aside duplicate copies.";
      const available = new Set(puzzle.files.filter(file => isReportValid(file, puzzle)).map(file => file.vpg));
      if (completed.size !== available.size) return "At least one valid available report has been set aside.";
      const missing = puzzle.manifest.filter(name => !completed.has(name));
      return submission.retry.size === missing.length && missing.every(name => submission.retry.has(name))
        ? "" : "The retry queue should contain only expected VPGs that have no valid PDF.";
    },
    queue(snapshot, assignments) {
      return snapshot.tickets.every(ticket => assignments[ticket.id] === queueLane(ticket, snapshot))
        ? "" : "Check the clock and dated closure evidence, then move any unfinished or misplaced tickets.";
    }
  };

  const rules = { checks, chronologicalIds, accountMatches, newestAlert, queueLane };
  if (typeof module === "object" && module.exports) module.exports = rules;
  else window.SupportLabMissionRules = rules;
})();
