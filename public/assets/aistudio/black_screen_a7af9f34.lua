function onCreate()
    makeLuaSprite('blackout','',0,0)
    makeGraphic('blackout',1920,1080,'#000000')
    setObjectCamera('blackout', 'camHUD')
    setObjectOrder('blackout', '0')
	setObjectOrder('blackout', getObjectOrder('RedFlash') - 1)
    setProperty('blackout.alpha', 1) -- começa invisível
    addLuaSprite('blackout')

    makeLuaSprite('collab','collab', -305, -190)
    setObjectCamera('collab', 'camOTHER')
    setProperty('collab.alpha', 0) -- começa invisível
    setProperty('collab.scale.x', 0.7) -- tamanho ajustado
    setProperty('collab.scale.y', 0.7)
    addLuaSprite('collab', true)

    makeLuaSprite('week8','week8', -350, -190)
    setObjectCamera('week8', 'camOTHER')
    setProperty('week8.alpha', 0) -- começa invisível
    setProperty('week8.scale.x', 0.7) -- tamanho ajustado
    setProperty('week8.scale.y', 0.7)
    addLuaSprite('week8', true)
end

function onStepHit()
    if curStep == 1 then
        setProperty('blackout.alpha', 1)
        doTweenAlpha('fade', 'blackout', 0, 1, 'linear') -- fade in em 1 segundo
    end
    if curStep == 463 then
    setProperty('blackout.visible', true)
        setProperty('blackout.alpha', 1)
    end

    if curStep == 465 then
        setProperty('blackout.alpha', 0) -- garante que esteja invisível
    end

    if curStep == 476 then
        setProperty('blackout.alpha', 1)
    end
    if curStep == 478 then
        setProperty('camGame.zoom', 3)
    end
    if curStep == 479 then
        setProperty('blackout.alpha', 0) -- garante que esteja invisível
    end
    if curStep == 741 then
        setProperty('camGame.zoom', 1)
    end
    if curStep == 1249 then
        setProperty('blackout.alpha', 0)
        doTweenAlpha('fade', 'blackout', 1, 2.5, 'linear') -- fade in em 1 segundo
    end
end
