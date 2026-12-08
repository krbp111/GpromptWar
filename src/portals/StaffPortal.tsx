import React, { useState } from 'react';
import { Users, ClipboardCheck, PackageCheck, CalendarClock, Activity, Plus } from 'lucide-react';
import { EcosystemState } from '../types';
import { api } from '../api';

interface StaffPortalProps {
  state: EcosystemState;
  onRefresh: () => Promise<void>;
}

const STAFF_DIRECTORY = [
  { name: 'Rohan Verma', role: 'Operations Manager', permissions: 'Orders, Bookings, Enquiries, Inventory', shift: '09:00 AM – 06:00 PM' },
  { name: 'Ananya Sen', role: 'Customer Concierge', permissions: 'Bookings, Enquiries, Reviews', shift: '10:00 AM – 07:00 PM' },
  { name: 'Karthik N.', role: 'Inventory & Dispatch Lead', permissions: 'Orders, Stock Updates', shift: '08:00 AM – 05:00 PM' },
];

export const StaffPortal: React.FC<StaffPortalProps> = ({ state, onRefresh }) => {
  const [newTask, setNewTask] = useState({
    assignee: STAFF_DIRECTORY[0].name,
    title: '',
    priority: 'Medium' as 'High' | 'Medium' | 'Low',
    schedule: 'Today, 06:00 PM',
  });

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const staff = STAFF_DIRECTORY.find((s) => s.name === newTask.assignee);
    await api.createStaffTask({ ...newTask, role: staff?.role || 'Staff' });
    await onRefresh();
    setNewTask({ ...newTask, title: '' });
  };

  return (
    <div className="space-y-6">
      {/* Staff Profiles & RBAC Permissions */}
      <div className="aurora-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold flex items-center gap-2">
              <Users className="w-5 h-5 text-[#42DCC5]" />
              <span>Staff Operations & Role-Based Workspace</span>
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Manage team schedules, assigned tasks, order fulfillment & customer enquiries.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STAFF_DIRECTORY.map((s) => (
            <div key={s.name} className="aurora-surface rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{s.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#42BDEB]/15 text-[#42BDEB] font-bold">
                  {s.role}
                </span>
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">Permissions: {s.permissions}</div>
              <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                <CalendarClock className="w-3 h-3" />
                <span>Shift: {s.shift}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Fulfillment + Task Assignment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="aurora-card rounded-3xl p-5 space-y-4">
          <h3 className="font-bold text-base flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-[#FF9854]" />
            <span>Order Fulfillment Pipeline</span>
          </h3>
          <div className="space-y-2.5">
            {state.orders.map((ord) => (
              <div key={ord.id} className="aurora-surface rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{ord.id} · {ord.customerName}</span>
                  <span>₹{ord.total.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['confirmed', 'preparing', 'ready', 'delivered'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={async () => {
                        await api.updateOrder(ord.id, { status: st });
                        await onRefresh();
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        ord.status === st ? 'bg-[#42BDEB] text-slate-950' : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="aurora-card rounded-3xl p-5 space-y-4">
          <h3 className="font-bold text-base flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-[#A66BFA]" />
            <span>Task Assignment & Schedules</span>
          </h3>
          <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              required
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              placeholder="Assign task..."
              className="sm:col-span-2 px-3 py-2 rounded-xl aurora-surface text-xs"
            />
            <select
              value={newTask.assignee}
              onChange={(e) => setNewTask({ ...newTask, assignee: e.target.value })}
              className="px-2.5 py-2 rounded-xl aurora-surface text-xs"
            >
              {STAFF_DIRECTORY.map((s) => (
                <option key={s.name} value={s.name}>{s.name}</option>
              ))}
            </select>
            <button type="submit" className="px-3 py-2 rounded-xl aurora-cta text-xs font-bold flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              <span>Assign</span>
            </button>
          </form>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {state.staffTasks.map((task) => (
              <div key={task.id} className="aurora-surface rounded-2xl p-3 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold">{task.title}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {task.assignee} · {task.schedule} · {task.priority}
                  </div>
                </div>
                <select
                  value={task.status}
                  onChange={async (e) => {
                    await api.updateStaffTask(task.id, { status: e.target.value });
                    await onRefresh();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] text-[11px] font-bold cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Tracking Feed */}
      <div className="aurora-card rounded-3xl p-5 space-y-3">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#FF5B62]" />
          <span>Live Activity Tracking</span>
        </h3>
        <div className="space-y-2">
          {state.activityLogs.slice(0, 6).map((log) => (
            <div key={log.id} className="aurora-surface rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
              <span><strong>{log.actor}:</strong> {log.action}</span>
              <span className="text-[11px] text-[var(--text-muted)]">{log.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
