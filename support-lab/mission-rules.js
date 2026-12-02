(function () {
  "use strict";

  function sameOrder(values, expected) {
    return values.length === expected.length && expected.every((id, index) => values[index] === id);
  }

  function alertMatches(vpg, alert) {
    return alert && alert.name === vpg.name && alert.site === vpg.site && alert.level === vpg.level;
  }

  const checks = {
    timeline: (p, order) => sameOrder(order, p.answer),
    lookup(p, id) {
      const account = p.accounts.find(item => item.id === id);
      return Boolean(account && account.layout === p.target.layout && account.workload === p.target.workload);
    },
    triage(p, selected) {
      return selected.size === p.answer.length && p.answer.every(id => selected.has(id));
    },
    trace: (p, values) => sameOrder(values, p.answer),
    schedule(p, order) {
      const minutes = p.tasks.reduce((total, task) => total + (order.includes(task.id) ? task.duration : 0), 0);
      return minutes <= p.limit && sameOrder(order, p.answer);
    },
    join(p, links) {
      return p.vpgs.every(vpg => alertMatches(vpg, p.alerts.find(alert => alert.id === links[vpg.id])));
    },
    audit(p, index) {
      return Boolean(p.files[index] && p.files[index].month !== p.month);
    },
    queue(p, assignments) {
      return p.tickets.every(ticket => assignments[ticket.id] === ticket.lane);
    }
  };

  if (typeof module === "object" && module.exports) module.exports = { checks };
  else window.SupportLabMissionRules = { checks };
})();
