export function getAttendanceTarget() {
  const code = (localStorage.getItem("code") || "VIIT").toLowerCase()
  return code === "vpharma" ? 80 : 75
}

export function getTargetRatio() {
  const code = (localStorage.getItem("code") || "VIIT").toLowerCase()
  return code === "vpharma" ? 0.8 : 0.75
}

function attendanceTarget(x, y) {
  const target = getAttendanceTarget()
  const targetRatio = getTargetRatio()
  const missRatio = targetRatio === 0.8 ? 0.2 : 0.25
  const currentPercentage = (x / y) * 100

  if (currentPercentage < target) {
    const neededToReach = Math.trunc((targetRatio * y - x) / missRatio)
    return {
      currentPercentage: currentPercentage.toFixed(2) + "%",
      neededToReach,
      canDecrease: 0,
    }
  }

  if (currentPercentage > target) {
    const canDecrease = Math.trunc((x - targetRatio * y) / targetRatio)
    return {
      currentPercentage: currentPercentage.toFixed(2) + "%",
      neededToReach: 0,
      canDecrease,
    }
  }

  return {
    currentPercentage: target.toFixed(2) + "%",
    neededToReach: 0,
    canDecrease: 0,
  }
}

export default attendanceTarget
