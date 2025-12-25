/**
 * GCSE Physics Equation Solver
 * Handles all mathematical logic, variable generation, and worked solutions
 */

// Seeded Random Number Generator (Mulberry32)
class SeededRandom {
    constructor(seed) {
        this.seed = seed;
    }

    // Returns a random number between 0 and 1
    next() {
        let t = this.seed += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }

    // Returns a random integer between min and max (inclusive)
    nextInt(min, max) {
        return Math.floor(this.next() * (max - min + 1)) + min;
    }

    // Returns a random value based on min, max, step
    nextStep(min, max, step) {
        const steps = Math.floor((max - min) / step);
        const randomStep = Math.floor(this.next() * (steps + 1));
        return min + (randomStep * step);
    }
}

// Generate a seed from a string or use a random seed
function generateSeed(input = null) {
    if (input !== null && !isNaN(input)) {
        return parseInt(input);
    }
    return Math.floor(Math.random() * 2147483647);
}

// Generate variable values based on template
function generateVariables(template, rng) {
    const values = {};
    
    // First, add any constants
    if (template.constants) {
        for (const [key, value] of Object.entries(template.constants)) {
            values[key] = value;
        }
    }
    
    // Generate random values for each variable
    for (const [varName, config] of Object.entries(template.vars)) {
        const value = rng.nextStep(config.min, config.max, config.step);
        values[varName] = Number(value.toFixed(config.dp || 2));
    }
    
    return values;
}

// Format a number for display
function formatNumber(num, dp = null) {
    if (dp !== null) {
        return Number(num.toFixed(dp));
    }
    // Auto-format: remove trailing zeros
    return Number(num.toPrecision(10));
}

// Render prompt with variable values
function renderPrompt(template, values) {
    let prompt = template.prompt;
    for (const [varName, value] of Object.entries(values)) {
        prompt = prompt.replace(new RegExp(`\\{${varName}\\}`, 'g'), value);
    }
    return prompt;
}

// Solver functions for each question type
const solvers = {
    // Density: ρ = m / V
    density_calculate: (vars) => ({
        answer: vars.m / vars.V,
        steps: [
            { latex: '\\rho = \\frac{m}{V}' },
            { latex: `\\rho = \\frac{${vars.m}}{${vars.V}}` },
            { latex: `\\rho = ${formatNumber(vars.m / vars.V, 1)}\\ \\text{kg/m}^3` }
        ]
    }),

    density_find_mass: (vars) => ({
        answer: vars.rho * vars.V,
        steps: [
            { latex: `\\rho = \\frac{m}{V}` },
            { latex: `${vars.rho} = \\frac{m}{${vars.V}}` },
            { latex: `m = ${vars.rho} \\times ${vars.V}` },
            { latex: `m = ${formatNumber(vars.rho * vars.V, 1)}\\ \\text{kg}` }
        ]
    }),

    density_find_volume: (vars) => ({
        answer: vars.m / vars.rho,
        steps: [
            { latex: `\\rho = \\frac{m}{V}` },
            { latex: `${vars.rho} = \\frac{${vars.m}}{V}` },
            { latex: `V = \\frac{${vars.m}}{${vars.rho}}` },
            { latex: `V = ${formatNumber(vars.m / vars.rho, 4)}\\ \\text{m}^3` }
        ]
    }),

    // Speed: v = d / t
    speed_calculate: (vars) => ({
        answer: vars.d / vars.t,
        steps: [
            { latex: 'v = \\frac{d}{t}' },
            { latex: `v = \\frac{${vars.d}}{${vars.t}}` },
            { latex: `v = ${formatNumber(vars.d / vars.t, 1)}\\ \\text{m/s}` }
        ]
    }),

    speed_find_distance: (vars) => ({
        answer: vars.v * vars.t,
        steps: [
            { latex: `v = \\frac{d}{t}` },
            { latex: `${vars.v} = \\frac{d}{${vars.t}}` },
            { latex: `d = ${vars.v} \\times ${vars.t}` },
            { latex: `d = ${formatNumber(vars.v * vars.t, 1)}\\ \\text{m}` }
        ]
    }),

    speed_find_time: (vars) => ({
        answer: vars.d / vars.v,
        steps: [
            { latex: `v = \\frac{d}{t}` },
            { latex: `${vars.v} = \\frac{${vars.d}}{t}` },
            { latex: `t = \\frac{${vars.d}}{${vars.v}}` },
            { latex: `t = ${formatNumber(vars.d / vars.v, 1)}\\ \\text{s}` }
        ]
    }),

    // Acceleration: a = (v - u) / t
    acceleration_calculate: (vars) => ({
        answer: (vars.v - vars.u) / vars.t,
        steps: [
            { latex: 'a = \\frac{v - u}{t}' },
            { latex: `a = \\frac{${vars.v} - ${vars.u}}{${vars.t}}` },
            { latex: `a = \\frac{${vars.v - vars.u}}{${vars.t}}` },
            { latex: `a = ${formatNumber((vars.v - vars.u) / vars.t, 2)}\\ \\text{m/s}^2` }
        ]
    }),

    acceleration_find_final_velocity: (vars) => ({
        answer: vars.u + (vars.a * vars.t),
        steps: [
            { latex: `a = \\frac{v - u}{t}` },
            { latex: `${vars.a} = \\frac{v - ${vars.u}}{${vars.t}}` },
            { latex: `${vars.a} \\times ${vars.t} = v - ${vars.u}` },
            { latex: `${formatNumber(vars.a * vars.t, 1)} = v - ${vars.u}` },
            { latex: `v = ${vars.u} + ${formatNumber(vars.a * vars.t, 1)}` },
            { latex: `v = ${formatNumber(vars.u + (vars.a * vars.t), 1)}\\ \\text{m/s}` }
        ]
    }),

    // Force: F = m × a
    force_calculate: (vars) => ({
        answer: vars.m * vars.a,
        steps: [
            { latex: 'F = m \\times a' },
            { latex: `F = ${vars.m} \\times ${vars.a}` },
            { latex: `F = ${formatNumber(vars.m * vars.a, 1)}\\ \\text{N}` }
        ]
    }),

    force_find_mass: (vars) => ({
        answer: vars.F / vars.a,
        steps: [
            { latex: `F = m \\times a` },
            { latex: `${vars.F} = m \\times ${vars.a}` },
            { latex: `m = \\frac{${vars.F}}{${vars.a}}` },
            { latex: `m = ${formatNumber(vars.F / vars.a, 1)}\\ \\text{kg}` }
        ]
    }),

    force_find_acceleration: (vars) => ({
        answer: vars.F / vars.m,
        steps: [
            { latex: `F = m \\times a` },
            { latex: `${vars.F} = ${vars.m} \\times a` },
            { latex: `a = \\frac{${vars.F}}{${vars.m}}` },
            { latex: `a = ${formatNumber(vars.F / vars.m, 2)}\\ \\text{m/s}^2` }
        ]
    }),

    // Weight: W = m × g
    weight_calculate: (vars) => ({
        answer: vars.m * vars.g,
        steps: [
            { latex: 'W = m \\times g' },
            { latex: `W = ${vars.m} \\times ${vars.g}` },
            { latex: `W = ${formatNumber(vars.m * vars.g, 0)}\\ \\text{N}` }
        ]
    }),

    // Pressure: P = F / A
    pressure_calculate: (vars) => ({
        answer: vars.F / vars.A,
        steps: [
            { latex: 'P = \\frac{F}{A}' },
            { latex: `P = \\frac{${vars.F}}{${vars.A}}` },
            { latex: `P = ${formatNumber(vars.F / vars.A, 1)}\\ \\text{Pa}` }
        ]
    }),

    pressure_find_force: (vars) => ({
        answer: vars.P * vars.A,
        steps: [
            { latex: `P = \\frac{F}{A}` },
            { latex: `${vars.P} = \\frac{F}{${vars.A}}` },
            { latex: `F = ${vars.P} \\times ${vars.A}` },
            { latex: `F = ${formatNumber(vars.P * vars.A, 1)}\\ \\text{N}` }
        ]
    }),

    pressure_find_area: (vars) => ({
        answer: vars.F / vars.P,
        steps: [
            { latex: `P = \\frac{F}{A}` },
            { latex: `${vars.P} = \\frac{${vars.F}}{A}` },
            { latex: `A = \\frac{${vars.F}}{${vars.P}}` },
            { latex: `A = ${formatNumber(vars.F / vars.P, 3)}\\ \\text{m}^2` }
        ]
    }),

    // Work: W = F × d
    work_calculate: (vars) => ({
        answer: vars.F * vars.d,
        steps: [
            { latex: 'W = F \\times d' },
            { latex: `W = ${vars.F} \\times ${vars.d}` },
            { latex: `W = ${formatNumber(vars.F * vars.d, 0)}\\ \\text{J}` }
        ]
    }),

    // Kinetic Energy: Ek = ½mv²
    kinetic_energy_calculate: (vars) => ({
        answer: 0.5 * vars.m * vars.v * vars.v,
        steps: [
            { latex: 'E_k = \\frac{1}{2}mv^2' },
            { latex: `E_k = \\frac{1}{2} \\times ${vars.m} \\times ${vars.v}^2` },
            { latex: `E_k = 0.5 \\times ${vars.m} \\times ${vars.v * vars.v}` },
            { latex: `E_k = ${formatNumber(0.5 * vars.m * vars.v * vars.v, 0)}\\ \\text{J}` }
        ]
    }),

    // GPE: Ep = mgh
    gpe_calculate: (vars) => ({
        answer: vars.m * vars.g * vars.h,
        steps: [
            { latex: 'E_p = mgh' },
            { latex: `E_p = ${vars.m} \\times ${vars.g} \\times ${vars.h}` },
            { latex: `E_p = ${formatNumber(vars.m * vars.g * vars.h, 0)}\\ \\text{J}` }
        ]
    }),

    // Power: P = E / t
    power_calculate: (vars) => ({
        answer: vars.E / vars.t,
        steps: [
            { latex: 'P = \\frac{E}{t}' },
            { latex: `P = \\frac{${vars.E}}{${vars.t}}` },
            { latex: `P = ${formatNumber(vars.E / vars.t, 1)}\\ \\text{W}` }
        ]
    }),

    power_find_energy: (vars) => ({
        answer: vars.P * vars.t,
        steps: [
            { latex: `P = \\frac{E}{t}` },
            { latex: `${vars.P} = \\frac{E}{${vars.t}}` },
            { latex: `E = ${vars.P} \\times ${vars.t}` },
            { latex: `E = ${formatNumber(vars.P * vars.t, 0)}\\ \\text{J}` }
        ]
    }),

    // Ohm's Law: V = I × R
    ohms_law_voltage: (vars) => ({
        answer: vars.I * vars.R,
        steps: [
            { latex: 'V = I \\times R' },
            { latex: `V = ${vars.I} \\times ${vars.R}` },
            { latex: `V = ${formatNumber(vars.I * vars.R, 1)}\\ \\text{V}` }
        ]
    }),

    ohms_law_current: (vars) => ({
        answer: vars.V / vars.R,
        steps: [
            { latex: `V = I \\times R` },
            { latex: `${vars.V} = I \\times ${vars.R}` },
            { latex: `I = \\frac{${vars.V}}{${vars.R}}` },
            { latex: `I = ${formatNumber(vars.V / vars.R, 2)}\\ \\text{A}` }
        ]
    }),

    ohms_law_resistance: (vars) => ({
        answer: vars.V / vars.I,
        steps: [
            { latex: `V = I \\times R` },
            { latex: `${vars.V} = ${vars.I} \\times R` },
            { latex: `R = \\frac{${vars.V}}{${vars.I}}` },
            { latex: `R = ${formatNumber(vars.V / vars.I, 1)}\\ \\Omega` }
        ]
    }),

    // Electrical Power: P = I × V
    electrical_power: (vars) => ({
        answer: vars.I * vars.V,
        steps: [
            { latex: 'P = I \\times V' },
            { latex: `P = ${vars.I} \\times ${vars.V}` },
            { latex: `P = ${formatNumber(vars.I * vars.V, 1)}\\ \\text{W}` }
        ]
    }),

    // Charge: Q = I × t
    charge_calculate: (vars) => ({
        answer: vars.I * vars.t,
        steps: [
            { latex: 'Q = I \\times t' },
            { latex: `Q = ${vars.I} \\times ${vars.t}` },
            { latex: `Q = ${formatNumber(vars.I * vars.t, 1)}\\ \\text{C}` }
        ]
    }),

    // Wave speed: v = f × λ
    wave_speed: (vars) => ({
        answer: vars.f * vars.lambda,
        steps: [
            { latex: 'v = f \\times \\lambda' },
            { latex: `v = ${vars.f} \\times ${vars.lambda}` },
            { latex: `v = ${formatNumber(vars.f * vars.lambda, 1)}\\ \\text{m/s}` }
        ]
    }),

    wave_frequency: (vars) => ({
        answer: vars.v / vars.lambda,
        steps: [
            { latex: `v = f \\times \\lambda` },
            { latex: `${vars.v} = f \\times ${vars.lambda}` },
            { latex: `f = \\frac{${vars.v}}{${vars.lambda}}` },
            { latex: `f = ${formatNumber(vars.v / vars.lambda, 1)}\\ \\text{Hz}` }
        ]
    }),

    wave_period: (vars) => ({
        answer: 1 / vars.f,
        steps: [
            { latex: 'T = \\frac{1}{f}' },
            { latex: `T = \\frac{1}{${vars.f}}` },
            { latex: `T = ${formatNumber(1 / vars.f, 3)}\\ \\text{s}` }
        ]
    }),

    // Moments: M = F × d
    moment_calculate: (vars) => ({
        answer: vars.F * vars.d,
        steps: [
            { latex: 'M = F \\times d' },
            { latex: `M = ${vars.F} \\times ${vars.d}` },
            { latex: `M = ${formatNumber(vars.F * vars.d, 1)}\\ \\text{Nm}` }
        ]
    }),

    moment_find_force: (vars) => ({
        answer: vars.M / vars.d,
        steps: [
            { latex: `M = F \\times d` },
            { latex: `${vars.M} = F \\times ${vars.d}` },
            { latex: `F = \\frac{${vars.M}}{${vars.d}}` },
            { latex: `F = ${formatNumber(vars.M / vars.d, 1)}\\ \\text{N}` }
        ]
    }),

    pressure_calculate: (vars) => ({
        answer: vars.F / vars.A,
        steps: [
            { latex: `p = \\frac{F}{A}` },
            { latex: `p = \\frac{${vars.F}}{${vars.A}}` },
            { latex: `p = ${formatNumber(vars.F / vars.A, 1)}\\ \\text{Pa}` }
        ]
    }),

    pressure_find_force: (vars) => ({
        answer: vars.p * vars.A,
        steps: [
            { latex: `p = \\frac{F}{A}` },
            { latex: `F = p \\times A` },
            { latex: `F = ${vars.p} \\times ${vars.A}` },
            { latex: `F = ${formatNumber(vars.p * vars.A, 1)}\\ \\text{N}` }
        ]
    }),

    pressure_find_area: (vars) => ({
        answer: vars.F / vars.p,
        steps: [
            { latex: `p = \\frac{F}{A}` },
            { latex: `A = \\frac{F}{p}` },
            { latex: `A = \\frac{${vars.F}}{${vars.p}}` },
            { latex: `A = ${formatNumber(vars.F / vars.p, 4)}\\ \\text{m}^2` }
        ]
    }),

    pressure_depth_calculate: (vars) => ({
        answer: vars.h * vars.rho * vars.g,
        steps: [
            { latex: `p = h \\rho g` },
            { latex: `p = ${vars.h} \\times ${vars.rho} \\times ${vars.g}` },
            { latex: `p = ${formatNumber(vars.h * vars.rho * vars.g, 0)}\\ \\text{Pa}` }
        ]
    }),

    pressure_depth_find_depth: (vars) => ({
        answer: vars.p / (vars.rho * vars.g),
        steps: [
            { latex: `p = h \\rho g` },
            { latex: `h = \\frac{p}{\\rho g}` },
            { latex: `h = \\frac{${vars.p}}{${vars.rho} \\times ${vars.g}}` },
            { latex: `h = ${formatNumber(vars.p / (vars.rho * vars.g), 1)}\\ \\text{m}` }
        ]
    }),

    kinetic_energy_calculate: (vars) => ({
        answer: 0.5 * vars.m * vars.v * vars.v,
        steps: [
            { latex: `E_k = \\frac{1}{2}mv^2` },
            { latex: `E_k = \\frac{1}{2} \\times ${vars.m} \\times ${vars.v}^2` },
            { latex: `E_k = \\frac{1}{2} \\times ${vars.m} \\times ${vars.v * vars.v}` },
            { latex: `E_k = ${formatNumber(0.5 * vars.m * vars.v * vars.v, 1)}\\ \\text{J}` }
        ]
    }),

    kinetic_energy_find_mass: (vars) => ({
        answer: (2 * vars.Ek) / (vars.v * vars.v),
        steps: [
            { latex: `E_k = \\frac{1}{2}mv^2` },
            { latex: `\\frac{1}{2}mv^2 = ${vars.Ek}` },
            { latex: `mv^2 = 2 \\times ${vars.Ek}` },
            { latex: `m = \\frac{2 \\times ${vars.Ek}}{${vars.v}^2}` },
            { latex: `m = ${formatNumber((2 * vars.Ek) / (vars.v * vars.v), 1)}\\ \\text{kg}` }
        ]
    }),

    kinetic_energy_find_velocity: (vars) => ({
        answer: Math.sqrt((2 * vars.Ek) / vars.m),
        steps: [
            { latex: `E_k = \\frac{1}{2}mv^2` },
            { latex: `\\frac{1}{2}mv^2 = ${vars.Ek}` },
            { latex: `mv^2 = 2 \\times ${vars.Ek}` },
            { latex: `v^2 = \\frac{2 \\times ${vars.Ek}}{${vars.m}}` },
            { latex: `v = \\sqrt{\\frac{2 \\times ${vars.Ek}}{${vars.m}}}` },
            { latex: `v = ${formatNumber(Math.sqrt((2 * vars.Ek) / vars.m), 2)}\\ \\text{m/s}` }
        ]
    }),

    gravitational_potential_energy_calculate: (vars) => ({
        answer: vars.m * vars.g * vars.h,
        steps: [
            { latex: `E_p = mgh` },
            { latex: `E_p = ${vars.m} \\times ${vars.g} \\times ${vars.h}` },
            { latex: `E_p = ${formatNumber(vars.m * vars.g * vars.h, 0)}\\ \\text{J}` }
        ]
    }),

    gravitational_potential_energy_find_mass: (vars) => ({
        answer: vars.Ep / (vars.g * vars.h),
        steps: [
            { latex: `E_p = mgh` },
            { latex: `m = \\frac{E_p}{gh}` },
            { latex: `m = \\frac{${vars.Ep}}{${vars.g} \\times ${vars.h}}` },
            { latex: `m = ${formatNumber(vars.Ep / (vars.g * vars.h), 1)}\\ \\text{kg}` }
        ]
    }),

    gravitational_potential_energy_find_height: (vars) => ({
        answer: vars.Ep / (vars.m * vars.g),
        steps: [
            { latex: `E_p = mgh` },
            { latex: `h = \\frac{E_p}{mg}` },
            { latex: `h = \\frac{${vars.Ep}}{${vars.m} \\times ${vars.g}}` },
            { latex: `h = ${formatNumber(vars.Ep / (vars.m * vars.g), 1)}\\ \\text{m}` }
        ]
    }),

    work_done_calculate: (vars) => ({
        answer: vars.F * vars.s,
        steps: [
            { latex: `W = Fs` },
            { latex: `W = ${vars.F} \\times ${vars.s}` },
            { latex: `W = ${formatNumber(vars.F * vars.s, 0)}\\ \\text{J}` }
        ]
    }),

    work_done_find_force: (vars) => ({
        answer: vars.W / vars.s,
        steps: [
            { latex: `W = Fs` },
            { latex: `F = \\frac{W}{s}` },
            { latex: `F = \\frac{${vars.W}}{${vars.s}}` },
            { latex: `F = ${formatNumber(vars.W / vars.s, 1)}\\ \\text{N}` }
        ]
    }),

    work_done_find_distance: (vars) => ({
        answer: vars.W / vars.F,
        steps: [
            { latex: `W = Fs` },
            { latex: `s = \\frac{W}{F}` },
            { latex: `s = \\frac{${vars.W}}{${vars.F}}` },
            { latex: `s = ${formatNumber(vars.W / vars.F, 1)}\\ \\text{m}` }
        ]
    }),

    power_calculate: (vars) => ({
        answer: vars.W / vars.t,
        steps: [
            { latex: `P = \\frac{W}{t}` },
            { latex: `P = \\frac{${vars.W}}{${vars.t}}` },
            { latex: `P = ${formatNumber(vars.W / vars.t, 1)}\\ \\text{W}` }
        ]
    }),

    power_find_work: (vars) => ({
        answer: vars.P * vars.t,
        steps: [
            { latex: `P = \\frac{W}{t}` },
            { latex: `W = P \\times t` },
            { latex: `W = ${vars.P} \\times ${vars.t}` },
            { latex: `W = ${formatNumber(vars.P * vars.t, 0)}\\ \\text{J}` }
        ]
    }),

    power_find_time: (vars) => ({
        answer: vars.W / vars.P,
        steps: [
            { latex: `P = \\frac{W}{t}` },
            { latex: `t = \\frac{W}{P}` },
            { latex: `t = \\frac{${vars.W}}{${vars.P}}` },
            { latex: `t = ${formatNumber(vars.W / vars.P, 1)}\\ \\text{s}` }
        ]
    }),

    efficiency_calculate: (vars) => ({
        answer: (vars.output / vars.input) * 100,
        steps: [
            { latex: `\\text{Efficiency} = \\frac{\\text{useful energy output}}{\\text{energy input}} \\times 100\\%` },
            { latex: `\\text{Efficiency} = \\frac{${vars.output}}{${vars.input}} \\times 100\\%` },
            { latex: `\\text{Efficiency} = ${formatNumber((vars.output / vars.input) * 100, 1)}\\%` }
        ]
    }),

    charge_calculate: (vars) => ({
        answer: vars.I * vars.t,
        steps: [
            { latex: `Q = I \\times t` },
            { latex: `Q = ${vars.I} \\times ${vars.t}` },
            { latex: `Q = ${formatNumber(vars.I * vars.t, 1)}\\ \\text{C}` }
        ]
    }),

    charge_find_current: (vars) => ({
        answer: vars.Q / vars.t,
        steps: [
            { latex: `Q = I \\times t` },
            { latex: `I = \\frac{Q}{t}` },
            { latex: `I = \\frac{${vars.Q}}{${vars.t}}` },
            { latex: `I = ${formatNumber(vars.Q / vars.t, 2)}\\ \\text{A}` }
        ]
    }),

    charge_find_time: (vars) => ({
        answer: vars.Q / vars.I,
        steps: [
            { latex: `Q = I \\times t` },
            { latex: `t = \\frac{Q}{I}` },
            { latex: `t = \\frac{${vars.Q}}{${vars.I}}` },
            { latex: `t = ${formatNumber(vars.Q / vars.I, 1)}\\ \\text{s}` }
        ]
    }),

    voltage_calculate: (vars) => ({
        answer: vars.I * vars.R,
        steps: [
            { latex: `V = I \\times R` },
            { latex: `V = ${vars.I} \\times ${vars.R}` },
            { latex: `V = ${formatNumber(vars.I * vars.R, 1)}\\ \\text{V}` }
        ]
    }),

    voltage_find_current: (vars) => ({
        answer: vars.V / vars.R,
        steps: [
            { latex: `V = I \\times R` },
            { latex: `I = \\frac{V}{R}` },
            { latex: `I = \\frac{${vars.V}}{${vars.R}}` },
            { latex: `I = ${formatNumber(vars.V / vars.R, 2)}\\ \\text{A}` }
        ]
    }),

    voltage_find_resistance: (vars) => ({
        answer: vars.V / vars.I,
        steps: [
            { latex: `V = I \\times R` },
            { latex: `R = \\frac{V}{I}` },
            { latex: `R = \\frac{${vars.V}}{${vars.I}}` },
            { latex: `R = ${formatNumber(vars.V / vars.I, 1)}\\ \\Omega` }
        ]
    }),

    power_calculate_voltage_current: (vars) => ({
        answer: vars.V * vars.I,
        steps: [
            { latex: `P = V \\times I` },
            { latex: `P = ${vars.V} \\times ${vars.I}` },
            { latex: `P = ${formatNumber(vars.V * vars.I, 1)}\\ \\text{W}` }
        ]
    }),

    power_find_voltage: (vars) => ({
        answer: vars.P / vars.I,
        steps: [
            { latex: `P = V \\times I` },
            { latex: `V = \\frac{P}{I}` },
            { latex: `V = \\frac{${vars.P}}{${vars.I}}` },
            { latex: `V = ${formatNumber(vars.P / vars.I, 1)}\\ \\text{V}` }
        ]
    }),

    power_find_current: (vars) => ({
        answer: vars.P / vars.V,
        steps: [
            { latex: `P = V \\times I` },
            { latex: `I = \\frac{P}{V}` },
            { latex: `I = \\frac{${vars.P}}{${vars.V}}` },
            { latex: `I = ${formatNumber(vars.P / vars.V, 2)}\\ \\text{A}` }
        ]
    }),

    power_calculate_current_resistance: (vars) => ({
        answer: vars.I * vars.I * vars.R,
        steps: [
            { latex: `P = I^2 \\times R` },
            { latex: `P = ${vars.I}^2 \\times ${vars.R}` },
            { latex: `P = ${vars.I * vars.I} \\times ${vars.R}` },
            { latex: `P = ${formatNumber(vars.I * vars.I * vars.R, 1)}\\ \\text{W}` }
        ]
    }),

    energy_calculate: (vars) => ({
        answer: vars.P * vars.t,
        steps: [
            { latex: `E = P \\times t` },
            { latex: `E = ${vars.P} \\times ${vars.t}` },
            { latex: `E = ${formatNumber(vars.P * vars.t, 0)}\\ \\text{J}` }
        ]
    }),

    energy_find_power: (vars) => ({
        answer: vars.E / vars.t,
        steps: [
            { latex: `E = P \\times t` },
            { latex: `P = \\frac{E}{t}` },
            { latex: `P = \\frac{${vars.E}}{${vars.t}}` },
            { latex: `P = ${formatNumber(vars.E / vars.t, 1)}\\ \\text{W}` }
        ]
    }),

    energy_find_time: (vars) => ({
        answer: vars.E / vars.P,
        steps: [
            { latex: `E = P \\times t` },
            { latex: `t = \\frac{E}{P}` },
            { latex: `t = \\frac{${vars.E}}{${vars.P}}` },
            { latex: `t = ${formatNumber(vars.E / vars.P, 1)}\\ \\text{s}` }
        ]
    }),

    magnetic_force_calculate: (vars) => ({
        answer: vars.B * vars.I * vars.l,
        steps: [
            { latex: `F = B \\times I \\times l` },
            { latex: `F = ${vars.B} \\times ${vars.I} \\times ${vars.l}` },
            { latex: `F = ${formatNumber(vars.B * vars.I * vars.l, 2)}\\ \\text{N}` }
        ]
    }),

    magnetic_force_find_current: (vars) => ({
        answer: vars.F / (vars.B * vars.l),
        steps: [
            { latex: `F = B \\times I \\times l` },
            { latex: `I = \\frac{F}{B \\times l}` },
            { latex: `I = \\frac{${vars.F}}{${vars.B} \\times ${vars.l}}` },
            { latex: `I = ${formatNumber(vars.F / (vars.B * vars.l), 1)}\\ \\text{A}` }
        ]
    }),

    magnetic_flux_calculate: (vars) => ({
        answer: vars.B * vars.A,
        steps: [
            { latex: `\\Phi = B \\times A` },
            { latex: `\\Phi = ${vars.B} \\times ${vars.A}` },
            { latex: `\\Phi = ${formatNumber(vars.B * vars.A, 3)}\\ \\text{Wb}` }
        ]
    }),

    magnetic_flux_find_area: (vars) => ({
        answer: vars.Phi / vars.B,
        steps: [
            { latex: `\\Phi = B \\times A` },
            { latex: `A = \\frac{\\Phi}{B}` },
            { latex: `A = \\frac{${vars.Phi}}{${vars.B}}` },
            { latex: `A = ${formatNumber(vars.Phi / vars.B, 4)}\\ \\text{m}^2` }
        ]
    }),

    transformer_voltage_ratio: (vars) => ({
        answer: vars.V_p * (vars.N_s / vars.N_p),
        steps: [
            { latex: `\\frac{V_s}{V_p} = \\frac{N_s}{N_p}` },
            { latex: `V_s = V_p \\times \\frac{N_s}{N_p}` },
            { latex: `V_s = ${vars.V_p} \\times \\frac{${vars.N_s}}{${vars.N_p}}` },
            { latex: `V_s = ${formatNumber(vars.V_p * (vars.N_s / vars.N_p), 1)}\\ \\text{V}` }
        ]
    }),

    transformer_current_ratio: (vars) => ({
        answer: vars.I_p * (vars.N_p / vars.N_s),
        steps: [
            { latex: `\\frac{V_s}{V_p} = \\frac{I_p}{I_s}` },
            { latex: `I_s = \\frac{I_p \\times V_p}{V_s}` },
            { latex: `\\text{But } \\frac{V_s}{V_p} = \\frac{N_s}{N_p}, \\text{ so } \\frac{I_p}{I_s} = \\frac{N_s}{N_p}` },
            { latex: `I_s = I_p \\times \\frac{N_p}{N_s}` },
            { latex: `I_s = ${vars.I_p} \\times \\frac{${vars.N_p}}{${vars.N_s}}` },
            { latex: `I_s = ${formatNumber(vars.I_p * (vars.N_p / vars.N_s), 2)}\\ \\text{A}` }
        ]
    }),

    transformer_find_turns_primary: (vars) => ({
        answer: vars.N_s * (vars.V_p / vars.V_s),
        steps: [
            { latex: `\\frac{V_s}{V_p} = \\frac{N_s}{N_p}` },
            { latex: `N_p = N_s \\times \\frac{V_p}{V_s}` },
            { latex: `N_p = ${vars.N_s} \\times \\frac{${vars.V_p}}{${vars.V_s}}` },
            { latex: `N_p = ${formatNumber(vars.N_s * (vars.V_p / vars.V_s), 0)}\\ \\text{turns}` }
        ]
    }),

    transformer_find_turns_secondary: (vars) => ({
        answer: vars.N_p * (vars.V_s / vars.V_p),
        steps: [
            { latex: `\\frac{V_s}{V_p} = \\frac{N_s}{N_p}` },
            { latex: `N_s = N_p \\times \\frac{V_s}{V_p}` },
            { latex: `N_s = ${vars.N_p} \\times \\frac{${vars.V_s}}{${vars.V_p}}` },
            { latex: `N_s = ${formatNumber(vars.N_p * (vars.V_s / vars.V_p), 0)}\\ \\text{turns}` }
        ]
    }),

    wave_speed_calculate: (vars) => ({
        answer: vars.f * vars.lambda,
        steps: [
            { latex: `v = f \\times \\lambda` },
            { latex: `v = ${vars.f} \\times ${vars.lambda}` },
            { latex: `v = ${formatNumber(vars.f * vars.lambda, 2)}\\ \\text{m/s}` }
        ]
    }),

    wave_speed_find_frequency: (vars) => ({
        answer: vars.v / vars.lambda,
        steps: [
            { latex: `v = f \\times \\lambda` },
            { latex: `f = \\frac{v}{\\lambda}` },
            { latex: `f = \\frac{${vars.v}}{${vars.lambda}}` },
            { latex: `f = ${formatNumber(vars.v / vars.lambda, 1)}\\ \\text{Hz}` }
        ]
    }),

    wave_speed_find_wavelength: (vars) => ({
        answer: vars.v / vars.f,
        steps: [
            { latex: `v = f \\times \\lambda` },
            { latex: `\\lambda = \\frac{v}{f}` },
            { latex: `\\lambda = \\frac{${vars.v}}{${vars.f}}` },
            { latex: `\\lambda = ${formatNumber(vars.v / vars.f, 4)}\\ \\text{m}` }
        ]
    }),

    density_calculate: (vars) => ({
        answer: vars.m / vars.V,
        steps: [
            { latex: `\\rho = \\frac{m}{V}` },
            { latex: `\\rho = \\frac{${vars.m}}{${vars.V}}` },
            { latex: `\\rho = ${formatNumber(vars.m / vars.V, 1)}\\ \\text{kg/m}^3` }
        ]
    }),

    density_find_mass: (vars) => ({
        answer: vars.rho * vars.V,
        steps: [
            { latex: `\\rho = \\frac{m}{V}` },
            { latex: `m = \\rho \\times V` },
            { latex: `m = ${vars.rho} \\times ${vars.V}` },
            { latex: `m = ${formatNumber(vars.rho * vars.V, 1)}\\ \\text{kg}` }
        ]
    }),

    density_find_volume: (vars) => ({
        answer: vars.m / vars.rho,
        steps: [
            { latex: `\\rho = \\frac{m}{V}` },
            { latex: `V = \\frac{m}{\\rho}` },
            { latex: `V = \\frac{${vars.m}}{${vars.rho}}` },
            { latex: `V = ${formatNumber(vars.m / vars.rho, 4)}\\ \\text{m}^3` }
        ]
    }),

    specific_heat_capacity_calculate: (vars) => ({
        answer: vars.E / (vars.m * vars.delta_theta),
        steps: [
            { latex: `\\Delta E = mc\\Delta \\theta` },
            { latex: `c = \\frac{\\Delta E}{m\\Delta \\theta}` },
            { latex: `c = \\frac{${vars.E}}{${vars.m} \\times ${vars.delta_theta}}` },
            { latex: `c = ${formatNumber(vars.E / (vars.m * vars.delta_theta), 1)}\\ \\text{J/kg°C}` }
        ]
    }),

    specific_heat_capacity_find_energy: (vars) => ({
        answer: vars.m * vars.c * vars.delta_theta,
        steps: [
            { latex: `\\Delta E = mc\\Delta \\theta` },
            { latex: `\\Delta E = ${vars.m} \\times ${vars.c} \\times ${vars.delta_theta}` },
            { latex: `\\Delta E = ${formatNumber(vars.m * vars.c * vars.delta_theta, 0)}\\ \\text{J}` }
        ]
    }),

    specific_heat_capacity_find_mass: (vars) => ({
        answer: vars.E / (vars.c * vars.delta_theta),
        steps: [
            { latex: `\\Delta E = mc\\Delta \\theta` },
            { latex: `m = \\frac{\\Delta E}{c\\Delta \\theta}` },
            { latex: `m = \\frac{${vars.E}}{${vars.c} \\times ${vars.delta_theta}}` },
            { latex: `m = ${formatNumber(vars.E / (vars.c * vars.delta_theta), 2)}\\ \\text{kg}` }
        ]
    }),

    specific_heat_capacity_find_temperature_change: (vars) => ({
        answer: vars.E / (vars.m * vars.c),
        steps: [
            { latex: `\\Delta E = mc\\Delta \\theta` },
            { latex: `\\Delta \\theta = \\frac{\\Delta E}{mc}` },
            { latex: `\\Delta \\theta = \\frac{${vars.E}}{${vars.m} \\times ${vars.c}}` },
            { latex: `\\Delta \\theta = ${formatNumber(vars.E / (vars.m * vars.c), 1)}\\ \\text{°C}` }
        ]
    })
};

// Main solve function
function solveQuestion(template, seed = null) {
    // Generate or use provided seed
    const usedSeed = generateSeed(seed);
    const rng = new SeededRandom(usedSeed);
    
    // Generate variable values
    const values = generateVariables(template, rng);
    
    // Render the question text
    const questionText = renderPrompt(template, values);
    
    // Get the solver for this question type
    const solver = solvers[template.type];
    if (!solver) {
        throw new Error(`Unknown question type: ${template.type}`);
    }
    
    // Solve and get steps
    const solution = solver(values);
    
    // Apply rounding
    const dp = template.rounding?.dp ?? 2;
    const roundedAnswer = formatNumber(solution.answer, dp);
    
    // Calculate tolerance for answer checking
    const tolerance = Math.pow(10, -dp) / 2;
    
    return {
        id: template.id,
        type: template.type,
        seed: usedSeed,
        questionText,
        variables: values,
        answer: roundedAnswer,
        displayAnswer: `${roundedAnswer} ${template.unit}`,
        unit: template.unit,
        steps: solution.steps,
        tolerance,
        rounding: template.rounding
    };
}

// Check if user answer is correct
function checkAnswer(userInput, correctAnswer, tolerance) {
    // Parse the user input (strip units if present)
    const numericInput = parseFloat(userInput.replace(/[^0-9.\-]/g, ''));
    
    if (isNaN(numericInput)) {
        return {
            correct: false,
            feedback: 'Please enter a valid number'
        };
    }
    
    const difference = Math.abs(numericInput - correctAnswer);
    const isCorrect = difference <= tolerance;
    
    return {
        correct: isCorrect,
        userAnswer: numericInput,
        correctAnswer,
        difference,
        feedback: isCorrect 
            ? 'Correct! Well done!' 
            : `Not quite. Your answer: ${numericInput}, Correct answer: ${correctAnswer}`
    };
}

// Export for use in app.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { solveQuestion, checkAnswer, generateSeed, SeededRandom };
}
