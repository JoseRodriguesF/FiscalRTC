'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { AuditLogEntry, ENGINE_LABEL, FRIENDLY_TOOL_NAMES } from './types';

interface AuditLogsTabProps {
  logs: AuditLogEntry[];
  onRefresh: () => void;
  externalSearchQuery?: string;
}

export function AuditLogsTab({
  logs,
  onRefresh,
  externalSearchQuery,
}: AuditLogsTabProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'ok' | 'blocked'>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (externalSearchQuery !== undefined) {
      setQuery(externalSearchQuery);
    }
  }, [externalSearchQuery]);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const isOk = log.httpStatus >= 200 && log.httpStatus < 300;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'ok' && isOk) ||
        (statusFilter === 'blocked' && !isOk);
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        log.tool.toLowerCase().includes(q) ||
        log.harnessClient.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [logs, statusFilter, query]);

  return (
    <div className="p-6 md:p-7 rounded-[8px] bg-white border border-[#CBD6EA] shadow-[0_2px_10px_rgba(20,30,68,0.05)] flex flex-col gap-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h2 className="text-[#141E44] text-base font-bold">
            Audit Log Fiscal &amp; Observabilidade MCP
          </h2>
          <p className="text-xs text-[#64748B]">
            Rastreabilidade de todas as chamadas executadas, bloqueios de quota e tempos de resposta dos motores RFB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar tool ou harness..."
              className="pl-8 pr-3 py-2 rounded-[6px] bg-white border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#141E44]"
            />
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#141E44] text-xs font-bold text-white hover:bg-[#192554] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Atualizar
          </button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `Todos (${logs.length})` },
            {
              id: 'ok',
              label: `Autorizados (${logs.filter((l) => l.httpStatus < 300).length})`,
            },
            {
              id: 'blocked',
              label: `Bloqueados 403/429 (${logs.filter((l) => l.httpStatus >= 300).length})`,
            },
          ] as const
        ).map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setStatusFilter(pill.id)}
            className={`px-3 py-1.5 rounded-[5px] font-mono text-xs border transition-colors cursor-pointer ${
              statusFilter === pill.id
                ? 'bg-[#141E44] border-[#141E44] text-white font-semibold'
                : 'bg-white border-[#CBD5E1] text-[#475569] hover:text-[#141E44]'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto rounded-[6px] border border-[#E2E8F0]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
              <th className="py-3 px-4">Horário</th>
              <th className="py-3 px-4">Tool MCP</th>
              <th className="py-3 px-4">Motor RFB</th>
              <th className="py-3 px-4">Harness</th>
              <th className="py-3 px-4">Latência</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-xs">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#64748B]">
                  Nenhum registro encontrado para o filtro aplicado.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => {
                const isOk = log.httpStatus >= 200 && log.httpStatus < 300;
                const timeStr = new Date(log.timestamp).toLocaleTimeString('pt-BR', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                });
                return (
                  <tr
                    key={log.id}
                    className="bg-white hover:bg-[#F8FAFC] transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-[#64748B] whitespace-nowrap">
                      {timeStr}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-[#141E44] block">
                        {FRIENDLY_TOOL_NAMES[log.tool] || log.tool}
                      </span>
                      <span className="text-[11px] text-[#64748B] block max-w-[340px] truncate">
                        {log.summary}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#334155] whitespace-nowrap">
                      {ENGINE_LABEL[log.engineRepo] || log.engineRepo}
                    </td>
                    <td className="py-3.5 px-4 text-[#334155] whitespace-nowrap">
                      {log.harnessClient}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#64748B] whitespace-nowrap">
                      {log.latencyMs}ms
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[11px] font-bold ${
                          isOk
                            ? 'bg-[#ECFDF5] text-[#059669]'
                            : 'bg-[#FEF2F2] text-[#DC2626]'
                        }`}
                      >
                        {isOk ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <ShieldAlert className="w-3 h-3" />
                        )}
                        {log.httpStatus}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
