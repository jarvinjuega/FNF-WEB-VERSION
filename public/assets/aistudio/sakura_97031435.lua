local isSakuraBusy = false 

function onCreate()
    createInstance('sakura', 'objects.Character', {1410, 340, 'sakura'})
    setScrollFactor('sakura', 1, 1)
    addInstance('sakura')
end

function onBeatHit()
    if curBeat % 2 == 0 then
        danceIfNotSinging('sakura')
    end
end

function onEvent(name, value1, value2)
    if name == 'sserafimSing-(Pico)' or name == 'sserafimBeautiful-(Pico)' then
        if value1 == 'sakura' or value1 == 'all' then
            isSakuraBusy = true
        else
            isSakuraBusy = false
        end
    end
end

function danceIfNotSinging(char)
    local anim = getProperty(char .. '.animation.name')
    if anim ~= nil and not stringStartsWith(anim, 'sing') then
        callMethod(char .. '.dance', {''})
    end
end

-- Modificado para detectar o sufixo da nota do BF
function goodNoteHit(id, noteData, noteType, isSustainNote)
    if noteType == 'SakuraNote' or not isSakuraBusy then
        -- Pega o sufixo da nota (ex: '-alt') para a Sakura imitar o BF perfeitamente
        local suffix = getPropertyFromGroup('notes', id, 'animSuffix')
        sing('sakura', noteData, suffix)
    end
end

-- Função sing atualizada para aceitar sufixos
function sing(char, noteData, suffix)
    local anims = {
        'singLEFT',
        'singDOWN',
        'singUP',
        'singRIGHT',
        'singLEFT-alt',
        'singDOWN-alt',
        'singUP-alt',
        'singRIGHT-alt'
    }

    local animSuffix = suffix or ''
    local animToPlay = anims[noteData + 1] .. animSuffix

    playAnim(char, animToPlay, true)
    setProperty(char .. '.holdTimer', 0)
end

function singAll(noteData)
    -- Quando chamado pelo evento 'all', usa a animação padrão (sem sufixo)
    sing('sakura', noteData, '')
end