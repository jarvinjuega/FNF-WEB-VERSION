function onCreate()
    precacheSound('doorKick1')
    precacheSound('doorKick2')

    makeAnimatedLuaSprite('door-kick', 'characters/yunjin', 100, 100)
    addAnimationByPrefix('door-kick', 'kick1', 'kick a', 24, false);  
    addAnimationByPrefix('door-kick', 'kick2', 'kick b', 24, false);  
    addAnimationByPrefix('door-kick', 'static', 'kick a', 0, false);  
    setProperty('door-kick.alpha', 1) 
    setProperty('door-kick.scale.x', 1)
    setProperty('door-kick.scale.y', 1)
    addLuaSprite('door-kick')
    setProperty('door-kick.x', getProperty('dad.x') + 45)
    setProperty('door-kick.y', getProperty('dad.y') + -45)

        setProperty('dad.alpha', 0)
        setProperty('door.alpha', 0)
playAnim('door-kick', 'static', true)
end
function onStartCountdown()
    playAnim('door-kick', 'static', true)
    playAnim('bfGetUp', 'getup', true)
    playAnim('gfGetUp', 'getup', true)
    return Function_Continue
end

function onStepHit()
    if curStep == 8 then
    playSound('doorKick1', 0.2)
    playAnim('door-kick', 'kick1', true)
    end
    if curStep == 18 then
    playSound('doorKick2', 0.2)
    setProperty('door-kick.x', getProperty('dad.x') + -198)
    setProperty('door-kick.y', getProperty('dad.y') + -95)
    playAnim('door-kick', 'kick2', true)
    end
    if curStep == 20 then
        setProperty('door.alpha', 1)
    end
    if curStep == 38 then
        setProperty('dad.alpha', 1)
        setProperty('door-kick.alpha', 0)
    end
end
