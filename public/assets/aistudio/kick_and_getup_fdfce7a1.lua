function onCreate()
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

    makeAnimatedLuaSprite('bfGetUp', 'bfGetUp', 100, 100)
    addAnimationByPrefix('bfGetUp', 'getup', 'get up', 24, false);  
    addAnimationByPrefix('bfGetUp', 'static', 'static', 24, false);  
    setProperty('bfGetUp.alpha', 1) 
    setProperty('bfGetUp.scale.x', 1)
    setProperty('bfGetUp.scale.y', 1)
    addLuaSprite('bfGetUp')
    setProperty('bfGetUp.x', getProperty('boyfriend.x') + 20)
    setProperty('bfGetUp.y', getProperty('boyfriend.y') + 250)

    makeAnimatedLuaSprite('gfGetUp', 'gfGetUp', 100, 100)
    addAnimationByPrefix('gfGetUp', 'getup', 'get up', 24, false);  
    addAnimationByPrefix('gfGetUp', 'static', 'static', 24, false);  
    setProperty('gfGetUp.alpha', 1)
    setProperty('gfGetUp.scale.x', 1)
    setProperty('gfGetUp.scale.y', 1)
    addLuaSprite('gfGetUp')
    setProperty('gfGetUp.x', getProperty('gf.x') - 80)
    setProperty('gfGetUp.y', getProperty('gf.y') - 10)

    setProperty('boyfriend.alpha', 0)
    setProperty('gf.alpha', 0)
    setProperty('dad.alpha', 0)
    setProperty('door.alpha', 0)
end

-- Esse evento será chamado quando o countdown começar
function onStartCountdown()
    playAnim('door-kick', 'static', true)
    playAnim('bfGetUp', 'getup', true)
    playAnim('gfGetUp', 'getup', true)
    return Function_Continue
end

function onStepHit()
    if curStep == 8 then
    playAnim('door-kick', 'kick1', true)
    end
    if curStep == 18 then
    setProperty('door-kick.x', getProperty('dad.x') + -198)
    setProperty('door-kick.y', getProperty('dad.y') + -95)
    playAnim('door-kick', 'kick2', true)
        setProperty('boyfriend.alpha', 1)
        setProperty('gf.alpha', 1)
        setProperty('bfGetUp.alpha', 0)
        setProperty('gfGetUp.alpha', 0)
    end
    if curStep == 20 then
        setProperty('door.alpha', 1)
    end
    if curStep == 38 then
        setProperty('dad.alpha', 1)
        setProperty('door-kick.alpha', 0)
    end
end
