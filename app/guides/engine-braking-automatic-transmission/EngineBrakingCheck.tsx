"use client";

import {trackToolAction} from '@/lib/analytics';
import { useState } from "react";
import {ToolActions,ToolAssumptions,ToolCopy,ToolExample,ToolMethodology,ToolNotice,ToolPresets,ToolPrivacy,ToolReset,ToolResultJump} from "@/app/components/tools/ToolUX";
import {assessBraking,brakingDefaults,type BrakingInputs} from "./brakingModel";



export default function EngineBrakingCheck() {
    const [hasInteracted, setHasInteracted] = useState(false);

    const [transmission, setTransmission] =
        useState<BrakingInputs["transmission"]>("automatic");

    const [situation, setSituation] =
        useState<BrakingInputs["situation"]>("steep-descent");

    const [controlMethod, setControlMethod] =
        useState<BrakingInputs["controlMethod"]>("automatic");

    const [longDescent, setLongDescent] = useState(true);
    const [towing, setTowing] = useState(false);
    const [slipperyRoad, setSlipperyRoad] = useState(false);
    const [highRpmConcern, setHighRpmConcern] = useState(false);
    const [warningLight, setWarningLight] = useState(false);
    const [unusualBehavior, setUnusualBehavior] = useState(false);
    const [manualMentionsEngineBraking, setManualMentionsEngineBraking] =
        useState(false);

    const [notice,setNotice]=useState('');
    const markStarted=()=>{setHasInteracted(true);setNotice('');};
    const result=assessBraking({transmission,situation,controlMethod,longDescent,towing,slipperyRoad,highRpmConcern,warningLight,unusualBehavior,manualMentionsEngineBraking });
    const presets=[{id:'descent',label:'Long downhill example',description:'Conventional automatic, sustained descent.',draft:brakingDefaults},{id:'routine',label:'Routine dry-road driving',description:'No sustained descent, towing or reported warning.',draft:{...brakingDefaults,situation:'normal-driving' as const,longDescent:false}},{id:'traction',label:'Low-traction example',description:'Slippery road; traction takes priority.',draft:{...brakingDefaults,situation:'slippery' as const,slipperyRoad:true}}];
    function apply(next:BrakingInputs){setTransmission(next.transmission);setSituation(next.situation);setControlMethod(next.controlMethod);setLongDescent(next.longDescent);setTowing(next.towing);setSlipperyRoad(next.slipperyRoad);setHighRpmConcern(next.highRpmConcern);setWarningLight(next.warningLight);setUnusualBehavior(next.unusualBehavior);setManualMentionsEngineBraking(next.manualMentionsEngineBraking);}
    function load(id:string){const p=presets.find(p=>p.id===id);if(!p)return;apply(p.draft);setHasInteracted(true);setNotice('All vehicle, situation and warning selections replaced by the example.');}
    const summary=[result.heading,result.description,...result.factors,result.diagnosticCaution?'Vehicle-specific diagnostic caution applies.':'','Not a vehicle-specific gear or RPM recommendation.'].filter(Boolean).join('\n');
    return (
        <section
            id="engine-braking-check"
            className="scroll-mt-24 mx-auto max-w-4xl px-6 py-16"
        >
            <div data-nm-result-scope className="border-t border-[var(--border)] pt-12">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                    Engine Braking Check
                </p>

                <h2 className="mt-5 text-3xl font-semibold tracking-tight">
                    Is engine braking appropriate for what you are doing?
                </h2>

                <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">
                    Engine braking is not one single maneuver. Tell us what transmission
                    and driving situation you are dealing with, and the tool will
                    highlight the factors that matter.
                </p>

                <div className="mt-6 space-y-4"><ToolPresets presets={presets} onLoad={load} notice={notice}/><ToolResultJump target="engine-braking-check-results" preview={hasInteracted?(result.diagnosticCaution?'Vehicle-specific diagnostic caution':'Context: '+result.heading):'Review the scenario'}/></div>
                <div className="mt-6 space-y-6 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-8">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                            Vehicle
                        </p>

                        <div className="mt-6 grid gap-5 md:grid-cols-2">
                            <SelectField
                                label="Transmission type"
                                value={transmission}
                                onChange={(value) => {
                                    markStarted();
                                    setTransmission(value as BrakingInputs["transmission"]);
                                }}
                                options={[
                                    ["automatic", "Automatic"],
                                    ["cvt", "CVT"],
                                    ["manual", "Manual"],
                                ]}
                            />

                            <SelectField
                                label="How are you controlling it?"
                                value={controlMethod}
                                onChange={(value) => {
                                    markStarted();
                                    setControlMethod(value as BrakingInputs["controlMethod"]);
                                }}
                                options={[
                                    ["automatic", "Letting the transmission shift itself"],
                                    ["manual-mode", "Manual / sport shift mode"],
                                    ["paddles", "Paddle shifters"],
                                    ["lower-range", "Selecting a lower range"],
                                ]}
                            />
                        </div>
                    </div>

                    <div className="border-t border-[var(--border)] pt-10">
                        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                            Situation
                        </p>

                        <div className="mt-6">
                            <SelectField
                                label="What are you doing?"
                                value={situation}
                                onChange={(value) => {
                                    markStarted();

                                    const nextSituation = value as BrakingInputs["situation"];
                                    setSituation(nextSituation);

                                    if (nextSituation === "towing") {
                                        setTowing(true);
                                    }

                                    if (nextSituation === "slippery") {
                                        setSlipperyRoad(true);
                                    }
                                }}
                                options={[
                                    ["steep-descent", "Driving down a steep hill"],
                                    ["normal-driving", "Normal everyday driving"],
                                    ["towing", "Towing or carrying a heavy load"],
                                    ["slippery", "Driving on snow, ice, or another slippery surface"],
                                ]}
                            />
                        </div>

                        <div className="mt-6 space-y-4">
                            <CheckboxField
                                label="This is a long or sustained descent"
                                checked={longDescent}
                                onChange={(checked) => {
                                    markStarted();
                                    setLongDescent(checked);
                                }}
                            />

                            <CheckboxField
                                label="I am towing or carrying a heavy load"
                                checked={towing}
                                onChange={(checked) => {
                                    markStarted();
                                    setTowing(checked);
                                }}
                            />

                            <CheckboxField
                                label="The road is slippery"
                                checked={slipperyRoad}
                                onChange={(checked) => {
                                    markStarted();
                                    setSlipperyRoad(checked);
                                }}
                            />
                        </div>
                    </div>

                    <div className="border-t border-[var(--border)] pt-10">
                        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                            Things worth checking
                        </p>

                        <div className="mt-6 space-y-4">
                            <CheckboxField
                                label="The engine speed seems unusually high"
                                checked={highRpmConcern}
                                onChange={(checked) => {
                                    markStarted();
                                    setHighRpmConcern(checked);
                                }}
                            />

                            <CheckboxField
                                label="A transmission or powertrain warning light is on"
                                checked={warningLight}
                                onChange={(checked) => {
                                    markStarted();
                                    setWarningLight(checked);
                                }}
                            />

                            <CheckboxField
                                label="I notice unusual shifting, noise, vibration, or other behavior"
                                checked={unusualBehavior}
                                onChange={(checked) => {
                                    markStarted();
                                    setUnusualBehavior(checked);
                                }}
                            />

                            <CheckboxField
                                label="My owner's manual describes using a lower range or engine braking"
                                checked={manualMentionsEngineBraking}
                                onChange={(checked) => {
                                    markStarted();
                                    setManualMentionsEngineBraking(checked);
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div id="engine-braking-check-results" tabIndex={-1} className="scroll-mt-24 focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
                {hasInteracted ? (
                    <div
                        data-nm-result="ready"
                        className="mt-8 rounded-2xl border border-[var(--accent)] bg-white p-4 sm:p-8"
                        aria-live="polite"
                    >
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                            Engine Braking Check
                        </p>

                        {result.diagnosticCaution&&<ToolNotice tone="warning"><p className="font-semibold">Do not use this tool to diagnose a transmission problem</p><p>Warning lights, unusual behavior or concern about engine speed require vehicle-specific guidance and, where needed, appropriate mechanical diagnosis. The scenario below is general context, not approval to continue.</p></ToolNotice>}
                        <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                            {result.heading}
                        </h3>

                        <p className="mt-4 leading-8 text-[var(--muted)]">
                            {result.description}
                        </p>

                        {result.factors.length > 0 ? (
                            <div className="mt-8">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                                    Factors affecting the result
                                </p>

                                <ul className="mt-4 space-y-3">
                                    {result.factors.map((factor) => (
                                        <li
                                            key={factor}
                                            className="flex items-start gap-3 leading-7"
                                        >
                                            <span
                                                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                                                aria-hidden="true"
                                            />

                                            <span>{factor}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : null}



                        <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--background)] p-5">
                            <p className="font-semibold">
                                The owner&apos;s manual wins
                            </p>

                            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                                Automatic transmissions, CVTs, hybrids, towing modes, and
                                manual-shift systems behave differently. Use the ranges and
                                procedures specified for your vehicle rather than assuming a
                                gear or RPM target from another model applies to yours.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div
                        className="mt-8 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-8"
                        aria-live="polite"
                    >
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                            Engine Braking Check
                        </p>

                        <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                            Enter your driving situation to see what matters.
                        </h3>

                        <p className="mt-4 max-w-3xl leading-8 text-[var(--muted)]">
                            The example selections above describe a conventional automatic
                            on a long downhill grade. Change at least one answer before using
                            the result.
                        </p>
                    </div>
                )}</div>
                <div className="mt-6 space-y-4"><ToolActions>{hasInteracted&&<ToolCopy text={summary} anchor="engine-braking-check"/>}<ToolReset onReset={()=>{if(hasInteracted)trackToolAction('tool_reset',"engine-braking-check");apply(brakingDefaults);setNotice('');setHasInteracted(false);}}/></ToolActions>
                <ToolAssumptions>Educational decision rules only. This cannot evaluate actual road conditions, braking capacity, transmission limits or safe speed. Use your vehicle&apos;s manual, appropriate braking procedures and professional diagnosis where needed; never operate the tool while driving.</ToolAssumptions>
                <ToolMethodology><p>Diagnostic flags produce a separate prominent caution. The driving-context rules then prioritize slippery conditions, towing, sustained descent, and ordinary operation, in that order. Transmission type, shift controls and manual guidance supply context, not a computed safe gear or RPM.</p></ToolMethodology>
                <ToolExample>For a routine dry-road scenario without towing or a sustained descent, the checker returns normal operation. Switching to a slippery condition returns traction caution even if towing is also selected. A reported warning light adds a separate diagnostic caution.</ToolExample><ToolPrivacy><p>Selections remain in page memory; copy only if you want the summary on the clipboard.</p></ToolPrivacy></div>
            </div>
        </section>
    );
}

type SelectFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: Array<[string, string]>;
};

function SelectField({
    label,
    value,
    onChange,
    options,
}: SelectFieldProps) {
    return (
        <label className="block">
            <span className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                {label}
            </span>

            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--foreground)] transition focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
                {options.map(([optionValue, optionLabel]) => (
                    <option key={optionValue} value={optionValue}>
                        {optionLabel}
                    </option>
                ))}
            </select>
        </label>
    );
}

type CheckboxFieldProps = {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
};

function CheckboxField({
    label,
    checked,
    onChange,
}: CheckboxFieldProps) {
    return (
        <label className="flex cursor-pointer items-start gap-3 leading-7">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="mt-1 h-5 w-5 accent-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2"
            />

            <span>{label}</span>
        </label>
    );
}