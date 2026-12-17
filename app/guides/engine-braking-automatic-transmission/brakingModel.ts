type TransmissionType =
    | "automatic"
    | "cvt"
    | "manual";

type DrivingSituation =
    | "steep-descent"
    | "normal-driving"
    | "towing"
    | "slippery";

type ControlMethod =
    | "automatic"
    | "manual-mode"
    | "paddles"
    | "lower-range";

type Recommendation =
    | "appropriate"
    | "normal-operation"
    | "towing-guidance"
    | "traction-caution";

export type BrakingInputs={transmission:TransmissionType;situation:DrivingSituation;controlMethod:ControlMethod;longDescent:boolean;towing:boolean;slipperyRoad:boolean;highRpmConcern:boolean;warningLight:boolean;unusualBehavior:boolean;manualMentionsEngineBraking:boolean};
export const brakingDefaults:BrakingInputs={transmission:"automatic",situation:"steep-descent",controlMethod:"automatic",longDescent:true,towing:false,slipperyRoad:false,highRpmConcern:false,warningLight:false,unusualBehavior:false,manualMentionsEngineBraking:false};
export function assessBraking({transmission,situation,controlMethod,longDescent,towing,slipperyRoad,highRpmConcern,warningLight,unusualBehavior,manualMentionsEngineBraking}:BrakingInputs){
        const factors: string[] = [];

        if (transmission === "automatic") {
            factors.push(
                "You selected a conventional automatic transmission",
            );
        }

        if (transmission === "cvt") {
            factors.push(
                "You selected a continuously variable transmission",
            );
        }

        if (transmission === "manual") {
            factors.push(
                "You selected a manual transmission",
            );
        }

        if (longDescent) {
            factors.push(
                "You indicated a long or sustained descent",
            );
        }

        if (towing || situation === "towing") {
            factors.push(
                "Towing increases the importance of speed control and vehicle-specific guidance",
            );
        }

        if (slipperyRoad || situation === "slippery") {
            factors.push(
                "The road may be slippery, so traction is a more important concern",
            );
        }

        if (highRpmConcern) {
            factors.push(
                "You are concerned that the selected range may be producing unusually high engine speed",
            );
        }

        if (warningLight) {
            factors.push(
                "A transmission or powertrain warning light is present",
            );
        }

        if (unusualBehavior) {
            factors.push(
                "You reported unusual shifting, noise, vibration, or other behavior",
            );
        }

        if (manualMentionsEngineBraking) {
            factors.push(
                "Your owner's manual specifically describes an engine-braking or lower-range procedure",
            );
        }

        if (
            controlMethod === "manual-mode" ||
            controlMethod === "paddles" ||
            controlMethod === "lower-range"
        ) {
            factors.push(
                "You are using a driver-selectable transmission range or shift control",
            );
        }

        let recommendation: Recommendation;
        let heading: string;
        let description: string;

        if (slipperyRoad || situation === "slippery") {
            recommendation = "traction-caution";
            heading = "Traction is the bigger concern here.";
            description =
                "Engine braking can change the torque acting at the driven wheels. On snow, ice, or another low-traction surface, abrupt downshifting or strong engine braking can contribute to loss of grip. Use the vehicle's recommended slippery-road procedure rather than maximizing engine braking.";
        } else if (towing || situation === "towing") {
            recommendation = "towing-guidance";
            heading = "Use the vehicle's towing and downhill guidance.";
            description =
                "Engine braking can be useful while towing on a descent because it can reduce continuous reliance on the friction brakes. The appropriate gear, range, tow mode, speed, and load limits are vehicle-specific, so the owner's manual should control the strategy.";
        } else if (
            situation === "steep-descent" ||
            longDescent
        ) {
            recommendation = "appropriate";
            heading = "This is a normal use case for engine braking.";
            description =
                "Manufacturers commonly provide lower ranges, manual modes, or other transmission controls for downhill speed management. The goal is to supplement the friction brakes and avoid excessive brake heating—not to force an inappropriate gear or excessive engine speed.";
        } else {
            recommendation = "normal-operation";
            heading = "Normal automatic operation is usually enough.";
            description =
                "For ordinary driving, the transmission and friction brakes can generally manage routine deceleration without the driver deliberately selecting a lower range every time. Engine braking is a tool, not a requirement for every stop.";
        }

        return {
            recommendation,
            heading,
            description,
            factors,
            diagnosticCaution: warningLight || unusualBehavior || highRpmConcern,
        };
}
