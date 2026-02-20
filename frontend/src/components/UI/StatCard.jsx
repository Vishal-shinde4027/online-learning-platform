import React from 'react';

const StatCard = ({ title, value, icon: Icon, trend, color = 'accent' }) => {
    return (
        <div className="card group hover:scale-[1.02] transition-all duration-300">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
                    <h3 className="text-3xl font-bold text-white">{value}</h3>

                    {trend && (
                        <p className={`text-xs mt-2 font-medium ${trend > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {trend > 0 ? '+' : ''}{trend}% <span className="text-slate-500 font-normal ml-1">vs last month</span>
                        </p>
                    )}
                </div>

                <div className={`p-4 rounded-2xl bg-${color}/10 border border-${color}/20 text-${color} group-hover:bg-accent group-hover:text-white group-hover:border-accent transition-all duration-500`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
        </div>
    );
};

export default StatCard;
